import { NextRequest } from "next/server";
import * as jose from "jose";
import { Permissions, Role } from "@/app/generated/prisma/enums";
import UserJWTInfoSchema, { UserJWTInfo } from "@/dto/userJWTInfo";
import { request } from "https";

// user not found exception
export class UserNotFoundException extends Error {
    constructor(message: string) {
        super(message);
        this.name = "UserNotFoundException";
    }
}

export class UserInformationException extends Error {
    constructor(message: string) {
        super(message);
        this.name = "UserInformationException";
    }
}

export async function isAuthenticated(request : NextRequest):Promise<boolean>{

    const authToken = request.cookies.get("auth-token")

    if(authToken){
        try {
            const user = await jose.jwtVerify(
                authToken?.value || "",
                new TextEncoder().encode(process.env.JOSE_JWT_SECRET)
            )
            return true
        } catch (error) {
            console.log(error)
            return false
        }
        
    }else{
        return false
    }
}

export async function getUserInformation(request : NextRequest){

    if(await isAuthenticated(request)){
        const authToken = request.cookies.get("auth-token")

        const userInfomation = await jose.jwtVerify(
            authToken?.value || "",
            new TextEncoder().encode(process.env.JOSE_JWT_SECRET)
        )

        const user = UserJWTInfoSchema.parse(userInfomation.payload)

        if(!user.success){
            throw new UserInformationException("User information is invalid")
        }else{
            return user.data
        }

        // return userInfomation.payload

    }else{
        throw new UserNotFoundException("User not found")
    }

}

export async function isHavePermission(request : NextRequest , permission : Permissions):Promise<UserJWTInfo>{
    const user = await getUserInformation(request)

    if(user.permissions.includes(Permissions.ALL)){
        return true
    }

    if(user.permissions.includes(permission)){
        return true
    }else{
        return false
    }
}

export async function isAdminUser(request : NextRequest){
    const user = await getUserInformation(request)

    if(user.role === Role.ADMIN){
        return true
    }else{
        return false
    }
}

export async function isStaffUser(request : NextRequest){
    const user = await getUserInformation(request)

    if(user.role === Role.STAFF){
        return true
    }else{
        return false
    }
}

export async function isCustomerUser(request : NextRequest){
    
    const user = await getUserInformation(request)

    if(user.role === Role.CUSTOMER){
        return true
    }else{
        return false
    }
}