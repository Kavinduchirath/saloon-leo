import { NextRequest,NextResponse } from "next/server";

export async function GET(req:NextRequest) {
    try {
    const body = await req.json()
    }catch (error) {
        return NextResponse.json({
            "message":"Error creating user"
        }, {
            status: 500
        })
    }

}