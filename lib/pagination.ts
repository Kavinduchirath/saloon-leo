import { NextRequest } from "next/server";

export class PaginationException extends Error{
    constructor(message:string){
        super(message)
        this.name = "PaginationException"
    }
}

export type PaginationRequestInfoType = {
    pageSize: number;
    pageNumber: number;
};

export function getPaginationInfo(req:NextRequest): PaginationRequestInfoType{
    
    const pageSizeInString = req.nextUrl.searchParams.get("pageSize") || "10"
    const pageNumberInString = req.nextUrl.searchParams.get("pageNumber") || "1"

    const pageSize = parseInt(pageSizeInString)
    const pageNumber = parseInt(pageNumberInString)

    if(isNaN(pageSize) || isNaN(pageNumber)){
        throw new PaginationException("Invalid pageSize or pageNumber")
    }

    // check if pageSize and pageNumber are positive integers
    if(pageSize <= 0 || pageNumber <= 0){
        throw new PaginationException("pageSize and pageNumber must be positive integers")
    }

    // check pageSize and pageNumber are integer
    if(!Number.isInteger(pageSize) || !Number.isInteger(pageNumber)){
        throw new PaginationException("pageSize and pageNumber must be integers")
    }

    // page size limitations
    if(pageSize > 100){
        throw new PaginationException("pageSize cannot be greater than 100")
    }

    return {
        pageSize : pageSize,
        pageNumber : pageNumber
    }
}