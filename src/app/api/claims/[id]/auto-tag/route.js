import {NextResponse} from 'next/server';
import {classifyClaim}  from '@/llm/classifyClaim';
import Anthropic from '@anthropic-ai/sdk';

export async function POST(request, {params}){
    try{
        const resolvedParams = await params;
        const claimId = parseInt(resolvedParams.id);
        const { content } = await request.json();
        if(isNaN(claimId)){
            return NextResponse.json({ error: 'Invalid claim ID'}, { status: 400});
        }
        if(!content){
            return NextResponse.json({ error: 'Content is required'}, { status: 400});
        }

        const tag_predict = await classifyClaim(content);
        return NextResponse.json(tag_predict);
    }catch(error){
        if(error instanceof Anthropic.RateLimitError){
            console.error("Limite d'utilisation de l'API", error);
            return NextResponse.json({message: "Quota d'utilisation atteint, veuillez essayer ultérieurement."}, 
                {status: 429}
            )
        }
        if(error instanceof Anthropic.AuthenticationError){
            console.error("Erreur de la clé API(manquante/erronée)", error);
            return NextResponse.json({message: "Erreur de la clé API."}, {status: 401})
        }

        console.error('Erreur :', error);
        return NextResponse.json({message: `Erreur : ${error.message}`}, {status: 502});
    }
}