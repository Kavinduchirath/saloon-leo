import UserAuthenticationRequestSchema from "@/dto/userauthenticationRequest";
import prisma from "@/lib/prisma";
import { NextRequest,NextResponse } from "next/server";
import { Status } from "../generated/prisma/enums";
import { compare } from "bcryptjs";

export async function POST(req:NextRequest) {
    try {
    const body = await req.json()
    const parseBody = UserAuthenticationRequestSchema.safeParse(body)

    if(!parseBody.success){
        return NextResponse.json({
            "message":parseBody.error.issues[0].message
        }, {
            status: 400
        })
    }

    const user = await prisma.user.findFirst({
        where : {
            email : body.email,
        }
    })

    if(user == null){
        return NextResponse.json({
            "message":"User not found"
        }, {
            status: 404
        })
    }

    if(user.status != Status.ACTIVE){
        return NextResponse.json({
            "message":"User is not active"
        }, {
            status: 403
        })
    }

    const isPasswordValid = await compare(body.password, user.password)

    if(!isPasswordValid){
        return NextResponse.json({
            "message":"Invalid password"
        }, {
            status: 401
        })
    }

    return NextResponse.json({
        "message":"User Logged in successfully"
    }, {
        status: 200
    })


}catch (error) {
        return NextResponse.json({
            "message":"Error creating user"
        }, {
            status: 500
        })
    }

}