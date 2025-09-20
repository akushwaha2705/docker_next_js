import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET - Get chapter by ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const chapter = await prisma.chapter.findUnique({
      where: { id }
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

    return NextResponse.json({
      responseStatus: {
        statusCode: 200,
        message: 'Chapter retrieved successfully'
      },
      responseData: {
        chapter: {
          id: chapter.id,
          name: chapter.name,
          briefDescription: chapter.brief_description,
          requiredTrophies: chapter.required_trophies,
          image: chapter.image,
          active: chapter.active,
          createdAt: chapter.created_at,
          updatedAt: chapter.updated_at
        }
      }
    });

  } catch (error) {
    console.error('Error fetching chapter:', error);
    return NextResponse.json(
      {
        responseStatus: {
          statusCode: 500,
          message: 'Failed to fetch chapter'
        }
      },
      { status: 500 }
    );
  }
}

// PUT - Update chapter
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { name, briefDescription, requiredTrophies, image, active } = body;

    // Check if chapter exists
    const existingChapter = await prisma.chapter.findUnique({
      where: { id }
    });

    if (!existingChapter) {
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

    // Prepare update data
    const updateData: any = {};
    if (name !== undefined) updateData.name = name;
    if (briefDescription !== undefined) updateData.brief_description = briefDescription;
    if (requiredTrophies !== undefined) updateData.required_trophies = requiredTrophies;
    if (image !== undefined) updateData.image = image;
    if (active !== undefined) updateData.active = active ? 1 : 0;

    // Update chapter
    const updatedChapter = await prisma.chapter.update({
      where: { id },
      data: updateData
    });

    return NextResponse.json({
      responseStatus: {
        statusCode: 200,
        message: 'Chapter updated successfully'
      },
      responseData: {
        chapter: {
          id: updatedChapter.id,
          name: updatedChapter.name,
          briefDescription: updatedChapter.brief_description,
          requiredTrophies: updatedChapter.required_trophies,
          image: updatedChapter.image,
          active: updatedChapter.active,
          createdAt: updatedChapter.created_at,
          updatedAt: updatedChapter.updated_at
        }
      }
    });

  } catch (error) {
    console.error('Error updating chapter:', error);
    return NextResponse.json(
      {
        responseStatus: {
          statusCode: 500,
          message: 'Failed to update chapter'
        }
      },
      { status: 500 }
    );
  }
}

// DELETE - Soft delete chapter
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Check if chapter exists
    const existingChapter = await prisma.chapter.findUnique({
      where: { id }
    });

    if (!existingChapter) {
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

    // Soft delete by setting active to 0
    const deletedChapter = await prisma.chapter.update({
      where: { id },
      data: { 
        active: 0,
        updated_at: new Date()
      }
    });

    return NextResponse.json({
      responseStatus: {
        statusCode: 200,
        message: 'Chapter soft deleted successfully'
      },
      responseData: {
        chapter: {
          id: deletedChapter.id,
          name: deletedChapter.name,
          briefDescription: deletedChapter.brief_description,
          requiredTrophies: deletedChapter.required_trophies,
          image: deletedChapter.image,
          active: deletedChapter.active,
          createdAt: deletedChapter.created_at,
          updatedAt: deletedChapter.updated_at
        }
      }
    });

  } catch (error) {
    console.error('Error soft deleting chapter:', error);
    return NextResponse.json(
      {
        responseStatus: {
          statusCode: 500,
          message: 'Failed to soft delete chapter'
        }
      },
      { status: 500 }
    );
  }
} 