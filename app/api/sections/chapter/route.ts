import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    // Get query parameters
    const { searchParams } = new URL(request.url);
    const chapterId = searchParams.get('chapter_id');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const active = searchParams.get('active');

    // Validate required parameter
    if (!chapterId) {
      return NextResponse.json(
        {
          success: false,
          error: 'chapter_id parameter is required'
        },
        { status: 400 }
      );
    }

    // Calculate offset for pagination
    const offset = (page - 1) * limit;

    // Build where clause for filtering
    const where: any = {
      chapter_id: chapterId
    };
    
    if (active !== null) {
      where.active = active === 'true' ? 1 : 0;
    }

    // Get sections for the specific chapter using ChapterSectionMapping
    const chapterSectionMappings = await prisma.chapterSectionMapping.findMany({
      where,
      skip: offset,
      take: limit,
      orderBy: {
        created_at: 'desc'
      }
    });

    // Extract section IDs
    const sectionIds = chapterSectionMappings.map(mapping => mapping.section_id);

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
    const totalCount = await prisma.chapterSectionMapping.count({ where });

    // Calculate pagination info
    const totalPages = Math.ceil(totalCount / limit);
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;

    return NextResponse.json({
      success: true,
      data: sections,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages,
        hasNextPage,
        hasPrevPage
      }
    });

  } catch (error) {
    console.error('Error fetching sections by chapter:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch sections for chapter',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
} 