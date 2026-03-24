import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Game from '@/models/Game';

// GET - Fetch all games
export async function GET(request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const gameName = searchParams.get('name');
    if(gameName){
      const games = await Game.find({ name: gameName });
      return NextResponse.json({ success: true, games });
    }else{
      const games = await Game.find({}).sort({ createdAt: -1 });
      return NextResponse.json({ success: true, games });
    }
  } catch (error) {
    console.error('Error fetching games:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch games' },
      { status: 500 }
    );
  }
}

// POST - Create new game
export async function POST(request) {
  try {
    await dbConnect();
    const body = await request.json();
    
    const {
      name,
      singlePattiRate,
      harupRate,
      openingTime,
      closingTime,
      roundSettings,
      results
    } = body;

    // Check if game with same name already exists
    const existingGame = await Game.findOne({ name });
    if (existingGame) {
      return NextResponse.json(
        { success: false, error: 'Game with this name already exists' },
        { status: 400 }
      );
    }

    const newGame = new Game({
      name,
      singlePattiRate,
      harupRate,
      openingTime,
      closingTime,
      roundSettings: roundSettings || [],
      results: results || [],
      lastUpdated: new Date()
    });

    const savedGame = await newGame.save();
    return NextResponse.json({ success: true, game: savedGame });
  } catch (error) {
    console.error('Error creating game:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create game' },
      { status: 500 }
    );
  }
}

// PUT - Update existing game
export async function PUT(request) {
  try {
    await dbConnect();
    const body = await request.json();
    
    const {
      gameId,
      name,
      singlePattiRate,
      harupRate,
      openingTime,
      closingTime,
      roundSettings,
      isActive
    } = body;

    // Validate required fields
    if (!gameId) {
      return NextResponse.json(
        { success: false, error: 'Game ID is required' },
        { status: 400 }
      );
    }

    const updateData = {};
    
    // Only include fields that are provided and not undefined
    if (name !== undefined) updateData.name = name;
    if (singlePattiRate !== undefined) updateData.singlePattiRate = singlePattiRate;
    if (harupRate !== undefined) updateData.harupRate = harupRate;
    if (openingTime !== undefined) updateData.openingTime = openingTime;
    if (closingTime !== undefined) updateData.closingTime = closingTime;
    if (roundSettings !== undefined) updateData.roundSettings = roundSettings;
    if (isActive !== undefined) updateData.isActive = isActive;
    
    // Ensure we have at least one field to update
    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { success: false, error: 'No valid fields to update' },
        { status: 400 }
      );
    }
    
    updateData.lastUpdated = new Date();

    const updatedGame = await Game.findByIdAndUpdate(
      gameId,
      updateData,
      { new: true, runValidators: true }
    );

    if (!updatedGame) {
      return NextResponse.json(
        { success: false, error: 'Game not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, game: updatedGame });
  } catch (error) {
    console.error('Error updating game:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update game' },
      { status: 500 }
    );
  }
}

// DELETE - Delete game
export async function DELETE(request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const gameId = searchParams.get('gameId');

    if (!gameId) {
      return NextResponse.json(
        { success: false, error: 'Game ID is required' },
        { status: 400 }
      );
    }

    const deletedGame = await Game.findByIdAndDelete(gameId);
    
    if (!deletedGame) {
      return NextResponse.json(
        { success: false, error: 'Game not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, message: 'Game deleted successfully' });
  } catch (error) {
    console.error('Error deleting game:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete game' },
      { status: 500 }
    );
  }
}
