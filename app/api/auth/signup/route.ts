import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const ACCESS_TOKEN_EXPIRY = '7d';
const REFRESH_TOKEN_EXPIRY = '1d';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { 
      firstName, 
      lastName, 
      email, 
      password, 
      deviceType,
      city,
      pincode,
      contact,
      gender,
      obgPg,
      obgResident,
      interest
    } = body;

    // Validate required fields
    if (!firstName || !lastName || !email || !password || !deviceType) {
      return NextResponse.json(
        {
          responseStatus: {
            statusCode: 400
          },
          responseData: {
            error: 'firstName, lastName, email, password, and deviceType are required'
          }
        },
        { status: 400 }
      );
    }

    // Check if user already exists
    const existingUser = await prisma.user.findFirst({
      where: {
        email: email
      }
    });

    if (existingUser) {
      return NextResponse.json(
        {
          responseStatus: {
            statusCode: 409
          },
          responseData: {
            error: 'User with this email already exists'
          }
        },
        { status: 409 }
      );
    }

    // Create new user
    const newUser = await prisma.user.create({
      data: {
        id: crypto.randomUUID(),
        first_name: firstName,
        last_name: lastName,
        email: email,
        password: password, // In production, hash this password
        city: city || null,
        pincode: pincode || null,
        number: contact || null,
        gender: gender || null,
        obg_pg: obgPg || 'NOT_SPECIFIED',
        obg_resident: obgResident || 'NOT_SPECIFIED',
        interest: interest || 'NOT_SPECIFIED',
        is_profile_completed: 0,
        is_onboarding_completed: 0,
        active: 1,
        is_admin: 0,
        login_count: 0,
        device_info: deviceType,
        created_at: new Date(),
        updated_at: new Date()
      }
    });

    // Generate JWT tokens
    const accessToken = jwt.sign(
      { 
        sub: email, 
        tokenType: 'ACCESS',
        userId: newUser.id 
      },
      JWT_SECRET,
      { expiresIn: ACCESS_TOKEN_EXPIRY }
    );

    const refreshToken = jwt.sign(
      { 
        sub: email, 
        tokenType: 'REFRESH',
        userId: newUser.id 
      },
      JWT_SECRET,
      { expiresIn: REFRESH_TOKEN_EXPIRY }
    );

    // Update user's refresh token
    await prisma.user.update({
      where: { id: newUser.id },
      data: { 
        refresh_token: refreshToken
      }
    });

    // Get client IP address
    const ipAddress = request.headers.get('x-forwarded-for') || 
                     request.headers.get('x-real-ip') || 
                     '0:0:0:0:0:0:0:1';

    // Return success response with exact format
    return NextResponse.json({
      responseStatus: {
        statusCode: 201
      },
      responseData: {
        accessToken: accessToken,
        refreshToken: refreshToken,
        channel: deviceType.toUpperCase(),
        ipAddress: ipAddress,
        fcmToken: [], // New user won't have FCM tokens yet
        userId: newUser.id,
        firstName: newUser.first_name,
        lastName: newUser.last_name,
        email: newUser.email,
        city: newUser.city,
        pincode: newUser.pincode,
        isProfileCompleted: newUser.is_profile_completed === 1,
        isOnboardingCompleted: newUser.is_onboarding_completed === 1,
        isAdmin: newUser.is_admin === 1,
        contact: newUser.number
      }
    });

  } catch (error) {
    console.error('Error in signup:', error);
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