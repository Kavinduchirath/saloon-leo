import prisma from "@/lib/prisma"
import { NextRequest, NextResponse } from "next/server"

// export async function GET(req:NextRequest) {
//     console.log("Get Received")

//     return NextResponse.json({
//         "msg":"request recieved /api/route"
//     })
// }

export async function POST(req:NextRequest){

    const body = await req.json()
    console.log(body)
    console.log("Post recieved")

    return NextResponse.json({
        "mesage":"Req get /api"
    })
}

