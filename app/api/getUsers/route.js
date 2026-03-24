import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import User from '@/models/User';

export async function GET(request) {
  try {
    await dbConnect();
    
    // Get the phone parameter from the URL
    const { searchParams } = new URL(request.url);
    const phone = searchParams.get('phone');
    
    let users;
    
    if (phone) {
      // Search for users by phone number
      users = await User.find({ phone: phone });
    } else {
      // Get all users
      users = await User.find({});
    }
    
    return NextResponse.json({
      success: true,
      data: users,
      count: users.length
    });
    
  } catch (error) {
    console.error('Error fetching users:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to fetch users',
        error: error.message
      },
      { status: 500 }
    );
  }
}
