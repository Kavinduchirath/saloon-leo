import { NextRequest, NextResponse } from "next/server";
import * as jose from "jose";
import { Permissions, ProductStatus } from "@/app/generated/prisma/enums";
import { isHavePermission, UserNotFoundException } from "@/utils/authentication";
import ProductCreatiionRequestSchema from "@/dto/productCreationRequest";
import z from "zod";
import { Prisma } from "@/app/generated/prisma/client";
import prisma from "@/lib/prisma";
import productCreationRequest from "@/dto/productCreationRequest";
import ProductUpdateRequestSchema from "@/dto/productUpdateRequest";
import { getPaginationInfo, PaginationException } from "@/lib/pagination";
import { equal } from "assert";

export async function GET(req:NextRequest){
    try{
    const {pageSize, pageNumber} = getPaginationInfo(req)

    const isPermitted = await isHavePermission(req, Permissions.MANAGE_PRODUCT)

    // show not deleted products only
    // is not permitted show only active products

    let statusFilter : any= {
        equals : ProductStatus.ACTIVE
    }

    if(isPermitted){
        statusFilter = {
            status : ProductStatus.DELETED
        }
    }

    const count = await prisma.product.count({
        where :{
            status : statusFilter
        }
    })

    const totalPages = Math.ceil(count / pageSize)
    const skip = (pageNumber - 1) * pageSize

    const products = await prisma.product.findMany({
        // status != "DELETED"
        skip : skip,
        take : pageSize,
        where : {
            status : statusFilter
        }
    })

    // const name = req.nextUrl.searchParams.get("name")

    // const authToken = req.cookies.get("auth-token")
    // console.log(authToken)

    // const userInfomation = await jose.jwtVerify(
    //             authToken?.value || "",
    //             new TextEncoder().encode(process.env.JOSE_JWT_SECRET)
    //         )

    // console.log(userInfomation)

    const paginationInfo ={
        totaItems : count,
        totalPages : totalPages,
        currentPage : pageNumber,
        pageSize : pageSize
    }

    return NextResponse.json({
        mesaage:"from get /products/route",
        products : products,
        paginationInfo : paginationInfo
    });

    }catch(error){
        if(error instanceof PaginationException){
            return NextResponse.json({
                message : error.message
            }, {
                status : 400
            })
        }

        return NextResponse.json({
            message : "Internal server error"
        }, {
            status : 500
        })
    }
    
}

// if user has create all products
export async function POST(req:NextRequest){
    try {
        const isAllowed = await isHavePermission(req, Permissions.CREATE_PRODUCT)

        if(!isAllowed){
            return NextResponse.json({
                message : "User is not allowed to create product"
            }, {
                status : 403
            })
        }

        const body = await req.json()
        const productCreationRequest = ProductCreatiionRequestSchema.parse(body)

        const existsProduct = await prisma.product.findFirst({
            where : {
                sku : productCreationRequest.sku

            }
        })

        if(existsProduct != null){
            return NextResponse.json({
                message : "Product with this SKU already exists"
            }, {
                status : 400
            })
        }

        const createdProduct = await prisma.product.create({
            data : {
                sku : productCreationRequest.sku,
                name : productCreationRequest.name,
                altNames : productCreationRequest.altNames,
                description : productCreationRequest.description,
                price : productCreationRequest.price,
                compareAtPrice : productCreationRequest.compareAtPrice,
                countdown : productCreationRequest.countdown,
                category : productCreationRequest.category|| "",
                brand : productCreationRequest.brand,
            }
        })

        return NextResponse.json({
            message : "Product created successfully",
            product : createdProduct
        },
        {
            status : 201
        });

        //associate media with product

        for(let i = 0; i < productCreationRequest.mediaIDs.length; i++){
            const ifExists = await prisma.media.findUnique({
                where : {
                    id : productCreationRequest.mediaIDs[i]
                },
            })

            if(ifExists == null){
                continue
            }
            
            await prisma.productMediaRecord.create({
                data : {
                    productId : createdProduct.id,
                    mediaId : productCreationRequest.mediaIDs[i],
                    index : i
                },
            });
        }

        return NextResponse.json({
            message : "Product created successfully",
            product : createdProduct
        },
        {
            status : 201
        }
        )

    } catch (error) {
        if(error instanceof z.ZodError){
            return NextResponse.json({
                message : error.issues[0].message 
            }, {
                status : 400
            })
        }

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

// edit products
export async function PUT(req:NextRequest){
    try {
        const isAllowed = await isHavePermission(req, Permissions.MANAGE_PRODUCT)
        if (!isAllowed) {
            return NextResponse.json({
                message : "User is not allowed to update product"
            }, {
                status : 403
            })
        }
        const id = req.nextUrl.searchParams.get("id") || ""


        const body = await req.json()
        const productUpdateRequest = ProductUpdateRequestSchema.parse(body)

        const existingProduct = await prisma.product.findUnique({
            where : {
                id : id
            }
        })

        if(existingProduct == null){
            return NextResponse.json({
                message : "Product not found"
            }, {
                status : 404
            })
        }

        const updatedProduct = await prisma.product.update({
            where : {
                id : id
            },
            data : {
                sku : productUpdateRequest.sku || existingProduct.sku,
                name : productUpdateRequest.name || existingProduct.name,
                altNames : productUpdateRequest.altNames || existingProduct.altNames,
                description : productUpdateRequest.description || existingProduct.description,
                price : productUpdateRequest.price || existingProduct.price,
                compareAtPrice : productUpdateRequest.compareAtPrice || existingProduct.compareAtPrice,
                countdown : productUpdateRequest.countdown || existingProduct.countdown,
                category : productUpdateRequest.category || existingProduct.category,
                brand : productUpdateRequest.brand || existingProduct.brand
            }
        })

        if(productUpdateRequest.mediaIDs != null){
            await prisma.productMediaRecord.deleteMany({
                where : {
                    productId : id
                }
            })

            for(let i = 0; i < productUpdateRequest.mediaIDs.length; i++){
                const ifExists = await prisma.media.findUnique({
                    where : {
                        id : productUpdateRequest.mediaIDs[i]
                    }
                })

                if(ifExists == null){
                    continue
                }

                await prisma.productMediaRecord.create({
                    data : {
                        productId : updatedProduct.id,
                        mediaId : productUpdateRequest.mediaIDs[i],
                        index : i
                    }
                })
            }
        }

        return NextResponse.json({
            message : "Product updated successfully",
            product : updatedProduct
        }, {
            status : 200
        })

    }catch(error){

    }
}
