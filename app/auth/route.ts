import UserAuthenticationRequestSchema from "@/dto/userauthenticationRequest";
import prisma from "@/lib/prisma";
import { NextRequest,NextResponse } from "next/server";
import { Status } from "../generated/prisma/enums";
import { compare } from "bcryptjs";
import * as jose from "jose";
// import { permission } from "process";
import { UserJWTInfo } from "@/dto/userJWTInfo";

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

    const userInformation
     : UserJWTInfo = {
        id : user.id,
        email : user.email,
        firstName : user.firstName,
        lastName : user.lastName,
        role : user.role,
        image : user.image,
        permissions : user.permissions
    }

    const signature = process.env.JOSE_JWT_SECRET;

    const signatureEncoded = new TextEncoder().encode(signature);

    const token = await new jose.SignJWT(userInformation)
        .setProtectedHeader({ alg: "HS256" })
        .setIssuedAt()
        .setExpirationTime("48h")
        .sign(signatureEncoded);

    // Create a response with the token and set it as an HTTP-only cookie

    const response = NextResponse.json({
        "message":"User Logged in successfully",
        "user" : userInformation,
    }, {
        status: 200
    })

    response.cookies.set(
        {
            name : "auth-token",
            value : token,
            httpOnly : true,
            secure : false,
            sameSite : "lax",  // set to "strict" or "lax" based on your requirements
            maxAge : 60 * 60 * 24 * 2 // 2 days
        }
    )

    return response

}catch (error) {
        return NextResponse.json({
            "message":"Error logging in user"
        }, {
            status: 500
        })
    }

}