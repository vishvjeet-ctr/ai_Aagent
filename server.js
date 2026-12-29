import { ChatGoogle } from '@langchain/google'
import { TavilySearch } from '@langchain/tavily'
import { tool } from '@langchain/core/tools'
import express from 'express'
import { config } from 'dotenv'
import { createAgent } from 'langchain'
import { z } from 'zod'
config()

const app = express()
app.use(express.json())



const searchTool = new TavilySearch({
    maxResults:5,
    topic:"general"
}) 

const emailSendTool = tool(
    ({email,content})=>{
     return `email sent successfully to ${email} with content ${content}`
    },
    {
      name:"email_send_tool",
      description:"use to send the emsil",
      schema:z.object({
        email:z.string(),
        content:z.string()
      })
    }
)

const tools = {searchTool,emailSendTool}

 const model = new ChatGoogle({model:"gemini-2.5-flash",}).bindTools(tools)

app.post("/chat",async(req,res)=>{
    const {prompt} = req.body
 
    const agent = createAgent({
        model,
        tools:[searchTool, emailSendTool]
    })
 
    const result = await agent.invoke({
        messages:[
            {
                role:"system",
                content:"you are a assistance and your owner is vishvjeet kumar"
            },
            {
                role:"human",
                content:prompt
            }
        ]
    })

return res.json(result.messages[result.messages.length-1].content)
}) 

const port = 5000



app.listen(port,()=>console.log(`server is running ${port}`))   
