import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    // Get query parameters
    const { searchParams } = new URL(request.url);
    const courseId = searchParams.get('courseId');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const active = searchParams.get('active');

    // Validate required parameter
    if (!courseId) {
      return NextResponse.json(
        {
          responseStatus: {
            statusCode: 400,
            message: 'courseId parameter is required'
          }
        },
        { status: 400 }
      );
    }

    // Calculate offset for pagination
    const offset = (page - 1) * limit;

    // Build where clause for filtering
    const where: any = {
      course_id: courseId
    };
    
    if (active !== null) {
      where.active = active === 'true' ? 1 : 0;
    }

    // Get sections for the specific course using CourseSectionMapping
    const courseSectionMappings = await prisma.courseSectionMapping.findMany({
      where,
      skip: offset,
      take: limit,
      orderBy: {
        created_at: 'desc'
      }
    });

    // Extract section IDs
    const sectionIds = courseSectionMappings.map(mapping => mapping.section_id);

    // Get section details
    const sections = await prisma.section.findMany({
      where: {
        id: {
          in: sectionIds
        }
      },
      orderBy: {
        created_at: 'desc'
      }
    });

    // Get total count for pagination info
    const totalCount = await prisma.courseSectionMapping.count({ where });

    // Calculate pagination info
    const totalPages = Math.ceil(totalCount / limit);
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;

    // Format response to match external API
    return NextResponse.json({
      responseStatus: {
        statusCode: 200,
        message: 'Sections retrieved successfully'
      },
      responseData: {
        sections: sections.map(section => ({
          id: section.id,
          name: section.name,
          description: section.description,
          image: section.image,
          active: section.active,
          createdAt: section.created_at,
          updatedAt: section.updated_at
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
    console.error('Error fetching sections by course:', error);
    return NextResponse.json(
      {
        responseStatus: {
          statusCode: 500,
          message: 'Failed to fetch sections for course'
        }
      },
      { status: 500 }
    );
  }
} 