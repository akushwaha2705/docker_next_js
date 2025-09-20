import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const ACCESS_TOKEN_EXPIRY = '7d';
const REFRESH_TOKEN_EXPIRY = '1d';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password, deviceType } = body;

    // Validate required fields
    if (!email || !password || !deviceType) {
      return NextResponse.json(
        {
          responseStatus: {
            statusCode: 400
          },
          responseData: {
            error: 'Email, password, and deviceType are required'
          }
        },
        { status: 400 }
      );
    }

    // Find user by email
    const user = await prisma.user.findFirst({
      where: {
        email: email,
        active: 1
      }
    });

    if (!user) {
      return NextResponse.json(
        {
          responseStatus: {
            statusCode: 401
          },
          responseData: {
            error: 'Invalid credentials'
          }
        },
        { status: 401 }
      );
    }

    // In a real app, you would hash and compare passwords
    // For now, we'll do a simple comparison (you should use bcrypt in production)
    if (user.password !== password) {
      return NextResponse.json(
        {
          responseStatus: {
            statusCode: 401
          },
          responseData: {
            error: 'Invalid credentials'
          }
        },
        { status: 401 }
      );
    }

    // Generate JWT tokens
    const accessToken = jwt.sign(
      { 
        sub: email, 
        tokenType: 'ACCESS',
        userId: user.id 
      },
      JWT_SECRET,
      { expiresIn: ACCESS_TOKEN_EXPIRY }
    );

    const refreshToken = jwt.sign(
      { 
        sub: email, 
        tokenType: 'REFRESH',
        userId: user.id 
      },
      JWT_SECRET,
      { expiresIn: REFRESH_TOKEN_EXPIRY }
    );

    // Update user's refresh token in database
    await prisma.user.update({
      where: { id: user.id },
      data: { 
        refresh_token: refreshToken,
        login_count: (user.login_count || 0) + 1,
        device_info: deviceType,
        updated_at: new Date()
      }
    });

    // Get user's FCM tokens
    const fcmTokens = await prisma.userDeviceTokenMapping.findMany({
      where: {
        user_id: user.id,
        device_type: deviceType.toUpperCase(),
        active: 1
      },
      select: {
        id: true,
        device_token: true
      }
    });

    // Get client IP address
    const ipAddress = request.headers.get('x-forwarded-for') || 
                     request.headers.get('x-real-ip') || 
                     '0:0:0:0:0:0:0:1';

    // Return success response with exact format
    return NextResponse.json({
      responseStatus: {
        statusCode: 200
      },
      responseData: {
        accessToken: accessToken,
        refreshToken: refreshToken,
        channel: deviceType.toUpperCase(),
        ipAddress: ipAddress,
        fcmToken: fcmTokens.map(token => ({
          id: token.id,
          fcmToken: token.device_token
        })),
        userId: user.id,
        firstName: user.first_name,
        lastName: user.last_name,
        email: user.email,
        city: user.city,
        pincode: user.pincode,
        isProfileCompleted: user.is_profile_completed === 1,
        isOnboardingCompleted: user.is_onboarding_completed === 1,
        isAdmin: user.is_admin === 1,
        contact: user.number
      }
    });

  } catch (error) {
    console.error('Error in signin:', error);
    return NextResponse.json(
      {
        responseStatus: {
          statusCode: 500
        },
        responseData: {
          error: 'Internal server error',
          message: error instanceof Error ? error.message : 'Unknown error'
        }
      },
      { status: 500 }
    );
  }
} 