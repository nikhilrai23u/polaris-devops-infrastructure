import {google} from "@ai-sdk/google" ; 
import {generateText , Output} from "ai" ; 
import {NextResponse} from "next/server" ; 
import {z} from "zod" ; 

import { auth } from "@clerk/nextjs/server";

const quickEditSchema = z.object({
    editedCode: z
        .string()
        .describe(
            "The edited version of selected code based on the instruction"
        ),
});


const QUICK_EDIT_PROMPT = `You are a code editing assistant. Edit the selected code based on the user's instruction.

<context>
<selected_code>
{selectedCode}
</selected_code>
<full_code_context>
{fullCode}
</full_code_context>
</context>

{documentation}

<instruction>
{instruction}
</instruction>

<instructions>
Return ONLY the edited version of the selected code.
Maintain the same indentation level as the original.
Do not include any explanations or comments unless requested.
If the instruction is unclear or cannot be applied, return the original code unchanged.
</instructions>`;

export async function POST(request: Request) {
    try {
        const {userId} = await auth() ; 
        const {selectedCode , fullCode , instruction} = await request.json() ; 

        if(!userId) {
            return NextResponse.json(
                {error: "Unauthorised"} , 
                {status: 400}
            );
        }
        if(!selectedCode) {
            return NextResponse.json(
                {error: "Selected node is required"} , 
                {status: 400}
            );
        }

        if(!instruction) {
            return NextResponse.json(
                {error: "Instruction is required"} , 
                {status: 400}
            );
        }

        const prompt = QUICK_EDIT_PROMPT
            .replace("{selectedCode}" , selectedCode)
            .replace("{fullCode}" , fullCode || "")
            .replace("{instruction}" , instruction)
            .replace("{documentation}" , "");

        const {output} = await generateText({
            model: google("gemini-2.5-flash"),
            output: Output.object({schema: quickEditSchema}) , 
            prompt , 
        }) ;

        return NextResponse.json({editedCode: output.editedCode}) ; 
    } catch (error) {
        console.error("Edit error:" , error) ; 
        return NextResponse.json(
            {error: "Failed to generate edit"},
            {status: 500}
        );
    }
}; 
