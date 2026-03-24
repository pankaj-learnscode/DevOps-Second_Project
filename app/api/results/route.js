import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Result from '@/models/Result';

// GET - Fetch results for a specific date and game (optional)
export async function GET(request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date');
    const gameId = searchParams.get('gameId');
    const gameName = searchParams.get('gameName');
    
    let query = {};
    
    if (date) {
      // Parse date and create date range for the entire day
      const startDate = new Date(date);
      startDate.setHours(0, 0, 0, 0);
      const endDate = new Date(date);
      endDate.setHours(23, 59, 59, 999);
      
      query.date = { $gte: startDate, $lte: endDate };
    }
    
    if (gameId) {
      query.gameId = gameId;
    }
    
    if (gameName) {
      // Filter by game name (case-insensitive)
      query.gameName = { $regex: gameName, $options: 'i' };
    }
    
    const results = await Result.find(query)
      .sort({ date: -1, timeSlot: -1, roundNumber: -1 })
      .populate('gameId', 'name');
      
    return NextResponse.json({ success: true, results });
  } catch (error) {
    console.error('Error fetching results:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch results' },
      { status: 500 }
    );
  }
}

// POST - Add new result
export async function POST(request) {
  try {
    await dbConnect();
    const body = await request.json();
    
    const {
      gameId,
      gameName,
      roundId,
      roundNumber,
      startTime,
      endTime,
      result,
      timeSlot,
      isOpen,
      date
    } = body;

    // Check if result already exists for this game, round, and date
    const existingResult = await Result.findOne({
      gameId,
      roundId,
      date: date ? new Date(date) : new Date()
    });

    if (existingResult) {
      return NextResponse.json(
        { success: false, error: 'Result already exists for this round on this date' },
        { status: 400 }
      );
    }

    const newResult = new Result({
      gameId,
      gameName,
      roundId,
      roundNumber,
      startTime,
      endTime,
      result,
      timeSlot,
      isOpen: isOpen || false,
      date: date ? new Date(date) : new Date()
    });

    const savedResult = await newResult.save();
    return NextResponse.json({ success: true, result: savedResult });
  } catch (error) {
    console.error('Error creating result:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create result' },
      { status: 500 }
    );
  }
}

// PUT - Update existing result
export async function PUT(request) {
  try {
    await dbConnect();
    const body = await request.json();
    
    const {
      resultId,
      result,
      isOpen
    } = body;

    const updateData = {};
    if (result !== undefined) updateData.result = result;
    if (isOpen !== undefined) updateData.isOpen = isOpen;

    const updatedResult = await Result.findByIdAndUpdate(
      resultId,
      updateData,
      { new: true, runValidators: true }
    );

    if (!updatedResult) {
      return NextResponse.json(
        { success: false, error: 'Result not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, result: updatedResult });
  } catch (error) {
    console.error('Error updating result:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update result' },
      { status: 500 }
    );
  }
}

// DELETE - Delete result
export async function DELETE(request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const resultId = searchParams.get('resultId');

    if (!resultId) {
      return NextResponse.json(
        { success: false, error: 'Result ID is required' },
        { status: 400 }
      );
    }

    const deletedResult = await Result.findByIdAndDelete(resultId);
    
    if (!deletedResult) {
      return NextResponse.json(
        { success: false, error: 'Result not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, message: 'Result deleted successfully' });
  } catch (error) {
    console.error('Error deleting result:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete result' },
      { status: 500 }
    );
  }
}
