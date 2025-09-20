import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const chapterId = searchParams.get('chapterId');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const active = searchParams.get('active');

    // Validate required parameter
    if (!chapterId) {
      return NextResponse.json(
        {
          responseStatus: {
            statusCode: 400,
            message: 'chapterId parameter is required'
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

    // Calculate offset for pagination
    const offset = (page - 1) * limit;

    // Build where clause for filtering
    const where: any = {
      chapter_id: chapterId
    };
    
    if (active !== null) {
      where.active = active === 'true' ? true : false;
    }

    // Get questions for the specific chapter
    const questions = await prisma.chapterQuestionMapping.findMany({
      where,
      skip: offset,
      take: limit,
      orderBy: {
        created_at: 'desc'
      }
    });

    // Get total count for pagination info
    const totalCount = await prisma.chapterQuestionMapping.count({ where });

    // Calculate pagination info
    const totalPages = Math.ceil(totalCount / limit);
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;

    // Get answer options for each question
    const questionsWithAnswers = await Promise.all(
      questions.map(async (question) => {
        // Get answer options for this question
        const answerOptions = await prisma.questionAnswerMapping.findMany({
          where: {
            question_id: question.id,
            active: 1
          },
          orderBy: {
            created_at: 'asc'
          }
        });

        // Get file mappings for question options
        const optionFiles = await prisma.questionOptionFileMapping.findMany({
          where: {
            question_id: question.id,
            active: 1
          }
        });

        return {
          id: question.id,
          question: question.question,
          questionType: question.question_type,
          active: question.active,
          createdAt: question.created_at,
          updatedAt: question.updated_at,
          answerOptions: answerOptions.map(option => ({
            id: option.id,
            options: option.options,
            isTrue: option.is_true,
            description: option.description,
            active: option.active,
            createdAt: option.created_at,
            updatedAt: option.updated_at
          })),
          optionFiles: optionFiles.map(file => ({
            id: file.id,
            optionId: file.option_id,
            type: file.type_col,
            fileUrl: file.file_url,
            fileName: file.file_name,
            active: file.active,
            createdAt: file.created_at,
            updatedAt: file.updated_at
          }))
        };
      })
    );

    return NextResponse.json({
      responseStatus: {
        statusCode: 200,
        message: 'Questions retrieved successfully'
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
        },
        questions: questionsWithAnswers,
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
    console.error('Error fetching questions by chapter:', error);
    return NextResponse.json(
      {
        responseStatus: {
          statusCode: 500,
          message: 'Failed to fetch questions for chapter'
        }
      },
      { status: 500 }
    );
  }
}
