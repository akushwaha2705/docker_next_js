import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { randomUUID } from 'crypto';

// POST - Create a new chapter
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, briefDescription, requiredTrophies, image } = body;

    // Validate required fields
    if (!name) {
      return NextResponse.json(
        {
          responseStatus: {
            statusCode: 400,
            message: 'Name is required'
          }
        },
        { status: 400 }
      );
    }

    // Create new chapter
    const newChapter = await prisma.chapter.create({
      data: {
        id: randomUUID(),
        name,
        brief_description: briefDescription,
        required_trophies: requiredTrophies,
        image,
        active: 1,
        created_at: new Date(),
        updated_at: new Date()
      }
    });

    return NextResponse.json({
      responseStatus: {
        statusCode: 201,
        message: 'Chapter created successfully'
      },
      responseData: {
        chapter: {
          id: newChapter.id,
          name: newChapter.name,
          briefDescription: newChapter.brief_description,
          requiredTrophies: newChapter.required_trophies,
          image: newChapter.image,
          active: newChapter.active,
          createdAt: newChapter.created_at,
          updatedAt: newChapter.updated_at
        }
      }
    });

  } catch (error) {
    console.error('Error creating chapter:', error);
    return NextResponse.json(
      {
        responseStatus: {
          statusCode: 500,
          message: 'Failed to create chapter'
        }
      },
      { status: 500 }
    );
  }
}

// GET - Get all chapters with pagination and filtering
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const active = searchParams.get('active');
    const search = searchParams.get('search');

    // Calculate offset for pagination
    const offset = (page - 1) * limit;

    // Build where clause for filtering
    const where: any = {};
    
    if (active !== null) {
      where.active = active === 'true' ? 1 : 0;
    }

    if (search) {
      where.name = {
        contains: search
      };
    }

    // Get chapters with pagination
    const chapters = await prisma.chapter.findMany({
      where,
      skip: offset,
      take: limit,
      orderBy: {
        created_at: 'desc'
      }
    });

    // Get total count for pagination info
    const totalCount = await prisma.chapter.count({ where });

    // Calculate pagination info
    const totalPages = Math.ceil(totalCount / limit);
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;

    return NextResponse.json({
      responseStatus: {
        statusCode: 200,
        message: 'Chapters retrieved successfully'
      },
      responseData: {
        chapters: chapters.map(chapter => ({
          id: chapter.id,
          name: chapter.name,
          briefDescription: chapter.brief_description,
          requiredTrophies: chapter.required_trophies,
          image: chapter.image,
          active: chapter.active,
          createdAt: chapter.created_at,
          updatedAt: chapter.updated_at
        })),
        pagination: {
          currentPage: page,
          pageSize: limit,
          totalCount,
          totalPages,
          hasNextPage,
          hasPrevPage
        }
      }
    });

  } catch (error) {
    console.error('Error fetching chapters:', error);
    return NextResponse.json(
      {
        responseStatus: {
          statusCode: 500,
          message: 'Failed to fetch chapters'
        }
      },
      { status: 500 }
    );
  }
}
