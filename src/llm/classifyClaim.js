import {client} from './client.js';
import { ALLOWED_TAGS} from '@/constants/tags.js';

export async function classifyClaim(claim){

    const prompt = `# ROLE :
    Tu es un bot de classification de réclamations, ta tâche est
    d'analyser et de la catégoriser dans l'une des catégories prédéfinies.
    # CATEGORIE : 
    Les catégories disponibles sont les suivantes :
    _ Bank account or service: Issues related to a bank account or general banking services (fees, account closure...), excluding credit cards.
    _ Checking or savings account: Issues specifically related to a checking or savings account.
    _ Consumer Loan: Personal loan, excluding vehicle, mortgage, or payday loans.
    _ Credit card or prepaid card: Issues related to a credit card or a prepaid card.
    _ Credit reporting, credit repair services, or other personal consumer reports: Issues related to credit reports, credit repair agencies, or credit scores.
    _ Debt collection: Being contacted by a debt collection agency about a debt.
    _ Money transfer, virtual currency, or money service: Issues related to a money transfer, virtual currency, or a payment service.
    _ Mortgage: Issues related to a home loan.
    _ Other financial service: Any other financial service not covered by the categories above.
    _ Payday loan, title loan, or personal loan: Issues related to a payday loan, a title loan, or a short-term personal loan.
    _ Student loan: Issues related to a student loan.
    _ Vehicle loan or lease: Issues related to a vehicle loan or lease.
    # ANSWER FORMAT :
    Tu répondras uniquement avec la catégorie parmi celles listées ci-dessus, sans aucune explication.
    Le format doit respecter ce json : {{"category": "..."}}`

    const message = await client.messages.create({
        max_tokens: 50,
        messages: [{ role: "user", content: claim}],
        model: "claude-haiku-4-5",
        system: prompt,
        temperature: 0.2,
        output_config: {
            "format": {
                "type": "json_schema",
                "schema": {
                    "type": "object",
                    "properties": {"category": {"type": "string", "enum": ALLOWED_TAGS}},
                    "required": ["category"],
                    "additionalProperties": false
                }
            }
        }
    })
    
    const response_tag_txt = message.content[0].text;
    const response_tag_json = JSON.parse(response_tag_txt);
    if(!ALLOWED_TAGS.includes(response_tag_json.category)){
        throw new Error(`Le tag renseigner est : ${response_tag_json.category}. Il ne fait pas parti des tags autorisés.`)
    }
    return response_tag_json;
    
}