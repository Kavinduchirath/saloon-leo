import { NextRequest, NextResponse } from "next/server";
import * as jose from "jose";
import { Permissions } from "@/app/generated/prisma/enums";
import { isHavePermission, UserNotFoundException } from "@/utils/authentication";

export async function GET(req:NextRequest){

    const name = req.nextUrl.searchParams.get("name")
    // console.log(name)

    const authToken = req.cookies.get("auth-token")
    console.log(authToken)

     const userInfomation = await jose.jwtVerify(
                authToken?.value || "",
                new TextEncoder().encode(process.env.JOSE_JWT_SECRET)
            )

    console.log(userInfomation)

    return NextResponse.json({
        mesaage:"from get /products/route"
    })
}

// if user has create all products

export async function POST(req:NextRequest){
    try {
        const isAllowed = await isHavePermission(req, Permissions.CREATE_PRODUCT)
    } catch (error) {
        if((error instanceof UserNotFoundException)){
            return NextResponse.json({
                message : "User not found"
            }, {
                status : 404
            })
        }
        return NextResponse.json({
            message : "User is not allowed to create product"
        }, {
            status : 403
        })
    }  

    // console.log(user)


}
