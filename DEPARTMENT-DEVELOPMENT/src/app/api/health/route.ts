import { NextResponse } from "next/server";
export async function GET(){return NextResponse.json({status:"ok",service:"department-development",mode:"scaffold",database:"not-configured"});}
