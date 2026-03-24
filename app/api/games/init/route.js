import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Game from '@/models/Game';

// POST - Initialize database with default games
export async function POST() {
  try {
    await dbConnect();
    
    // Check if games already exist
    const existingGames = await Game.find({});
    if (existingGames.length > 0) {
      return NextResponse.json({ 
        success: true, 
        message: 'Games already exist in database',
        games: existingGames 
      });
    }

    // Create default games
    const defaultGames = [
      {
        name: 'Kalyan Matka',
        singlePattiRate: '9.5',
        harupRate: '95',
        openingTime: '09:00',
        closingTime: '23:00',
        isActive: true,
        roundSettings: [
          {
            id: 1,
            startTime: '09:00',
            endTime: '16:00',
            duration: 15,
            rounds: []
          },
          {
            id: 2,
            startTime: '16:00',
            endTime: '23:00',
            duration: 20,
            rounds: []
          }
        ],
        results: []
      },
      {
        name: 'Milan Day',
        singlePattiRate: '9.0',
        harupRate: '90',
        openingTime: '10:00',
        closingTime: '22:00',
        isActive: true,
        roundSettings: [
          {
            id: 1,
            startTime: '10:00',
            endTime: '15:00',
            duration: 15,
            rounds: []
          },
          {
            id: 2,
            startTime: '15:00',
            endTime: '22:00',
            duration: 25,
            rounds: []
          }
        ],
        results: []
      },
      {
        name: 'Rajdhani Night',
        singlePattiRate: '9.8',
        harupRate: '98',
        openingTime: '18:00',
        closingTime: '02:00',
        isActive: true,
        roundSettings: [
          {
            id: 1,
            startTime: '18:00',
            endTime: '23:00',
            duration: 20,
            rounds: []
          },
          {
            id: 2,
            startTime: '23:00',
            endTime: '02:00',
            duration: 30,
            rounds: []
          }
        ],
        results: []
      }
    ];

    const createdGames = await Game.insertMany(defaultGames);
    
    return NextResponse.json({ 
      success: true, 
      message: 'Default games created successfully',
      games: createdGames 
    });
  } catch (error) {
    console.error('Error initializing games:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to initialize games' },
      { status: 500 }
    );
  }
}
