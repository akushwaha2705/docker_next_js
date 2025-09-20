import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { randomUUID } from 'crypto';

// POST - Map chapter with section
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { chapterId, sectionId } = body;

    // Validate required fields
    if (!chapterId || !sectionId) {
      return NextResponse.json(
        {
          responseStatus: {
            statusCode: 400,
            message: 'Both chapterId and sectionId are required'
          }
        },
        { status: 400 }
      );
    }

    // Check if chapter exists
    const chapter = await prisma.chapter.findUnique({
      where: { id: chapterId }
    });

    if (!chapter) {
      return NextResponse.json(
        {
          responseStatus: {
            statusCode: 404,
            message: 'Chapter not found'
          }
        },
        { status: 404 }
      );
    }

    // Check if section exists
    const section = await prisma.section.findUnique({
      where: { id: sectionId }
    });

    if (!section) {
      return NextResponse.json(
        {
          responseStatus: {
            statusCode: 404,
            message: 'Section not found'
          }
        },
        { status: 404 }
      );
    }

    // Check if mapping already exists
    const existingMapping = await prisma.chapterSectionMapping.findFirst({
      where: {
        chapter_id: chapterId,
        section_id: sectionId,
        active: 1
      }
    });

    if (existingMapping) {
      return NextResponse.json(
        {
          responseStatus: {
            statusCode: 409,
            message: 'Chapter is already mapped to this section'
          }
        },
        { status: 409 }
      );
    }

    // Create new mapping
    const newMapping = await prisma.chapterSectionMapping.create({
      data: {
        id: randomUUID(),
        chapter_id: chapterId,
        section_id: sectionId,
        active: 1,
        created_at: new Date(),
        updated_at: new Date()
      }
    });

    return NextResponse.json({
      responseStatus: {
        statusCode: 201,
        message: 'Chapter mapped to section successfully'
      },
      responseData: {
        mapping: {
          id: newMapping.id,
          chapterId: newMapping.chapter_id,
          sectionId: newMapping.section_id,
          active: newMapping.active,
          createdAt: newMapping.created_at,
          updatedAt: newMapping.updated_at
        },
        chapter: {
          id: chapter.id,
          name: chapter.name,
          briefDescription: chapter.brief_description
        },
        section: {
          id: section.id,
          name: section.name,
          description: section.description
        }
      }
    });

  } catch (error) {
    console.error('Error mapping chapter to section:', error);
    return NextResponse.json(
      {
        responseStatus: {
          statusCode: 500,
          message: 'Failed to map chapter to section'
        }
      },
      { status: 500 }
    );
  }
}

// GET - Get chapters by section ID or sections by chapter ID
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const sectionId = searchParams.get('section_id');
    const chapterId = searchParams.get('chapter_id');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const active = searchParams.get('active');

    // Validate that at least one ID is provided
    if (!sectionId && !chapterId) {
      return NextResponse.json(
        {
          responseStatus: {
            statusCode: 400,
            message: 'Either section_id or chapter_id parameter is required'
          }
        },
        { status: 400 }
      );
    }

    // Calculate offset for pagination
    const offset = (page - 1) * limit;

    // Build where clause for filtering
    const where: any = {};
    
    if (sectionId) {
      where.section_id = sectionId;
    }
    
    if (chapterId) {
      where.chapter_id = chapterId;
    }
    
    if (active !== null) {
      where.active = active === 'true' ? 1 : 0;
    }

    // Get mappings with pagination
    const mappings = await prisma.chapterSectionMapping.findMany({
      where,
      skip: offset,
      take: limit,
      orderBy: {
        created_at: 'desc'
      }
    });

    // Get total count for pagination info
    const totalCount = await prisma.chapterSectionMapping.count({ where });

    // Calculate pagination info
    const totalPages = Math.ceil(totalCount / limit);
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;

    // Get detailed information for chapters and sections
    const mappingsWithDetails = await Promise.all(
      mappings.map(async (mapping) => {
        const [chapter, section] = await Promise.all([
          prisma.chapter.findUnique({
            where: { id: mapping.chapter_id }
          }),
          prisma.section.findUnique({
            where: { id: mapping.section_id }
          })
        ]);

        return {
          id: mapping.id,
          chapterId: mapping.chapter_id,
          sectionId: mapping.section_id,
          active: mapping.active,
          createdAt: mapping.created_at,
          updatedAt: mapping.updated_at,
          chapter: chapter ? {
            id: chapter.id,
            name: chapter.name,
            briefDescription: chapter.brief_description,
            image: chapter.image
          } : null,
          section: section ? {
            id: section.id,
            name: section.name,
            description: section.description,
            image: section.image
          } : null
        };
      })
    );

    return NextResponse.json({
      responseStatus: {
        statusCode: 200,
        message: 'Mappings retrieved successfully'
      },
      responseData: {
        mappings: mappingsWithDetails,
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
    console.error('Error fetching mappings:', error);
    return NextResponse.json(
      {
        responseStatus: {
          statusCode: 500,
          message: 'Failed to fetch mappings'
        }
      },
      { status: 500 }
    );
  }
}

// DELETE - Remove chapter from section mapping
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const mappingId = searchParams.get('mapping_id');
    const chapterId = searchParams.get('chapter_id');
    const sectionId = searchParams.get('section_id');

    // Validate that either mapping_id or both chapter_id and section_id are provided
    if (!mappingId && (!chapterId || !sectionId)) {
      return NextResponse.json(
        {
          responseStatus: {
            statusCode: 400,
            message: 'Either mapping_id or both chapter_id and section_id are required'
          }
        },
        { status: 400 }
      );
    }

    let whereClause: any = {};

    if (mappingId) {
      whereClause.id = mappingId;
    } else {
      whereClause.chapter_id = chapterId;
      whereClause.section_id = sectionId;
    }

    // Check if mapping exists
    const existingMapping = await prisma.chapterSectionMapping.findFirst({
      where: whereClause
    });

    if (!existingMapping) {
      return NextResponse.json(
        {
          responseStatus: {
            statusCode: 404,
            message: 'Mapping not found'
          }
        },
        { status: 404 }
      );
    }

    // Soft delete by setting active to 0
    const deletedMapping = await prisma.chapterSectionMapping.update({
      where: { id: existingMapping.id },
      data: { 
        active: 0,
        updated_at: new Date()
      }
    });

    return NextResponse.json({
      responseStatus: {
        statusCode: 200,
        message: 'Chapter-section mapping removed successfully'
      },
      responseData: {
        mapping: {
          id: deletedMapping.id,
          chapterId: deletedMapping.chapter_id,
          sectionId: deletedMapping.section_id,
          active: deletedMapping.active,
          createdAt: deletedMapping.created_at,
          updatedAt: deletedMapping.updated_at
        }
      }
    });

  } catch (error) {
    console.error('Error removing mapping:', error);
    return NextResponse.json(
      {
        responseStatus: {
          statusCode: 500,
          message: 'Failed to remove mapping'
        }
      },
      { status: 500 }
    );
  }
}

