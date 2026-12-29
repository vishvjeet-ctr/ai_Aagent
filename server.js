import { ChatGoogle } from '@langchain/google'
import { TavilySearch } from '@langchain/tavily'
import { MemorySaver } from '@langchain/langgraph'
import { tool } from '@langchain/core/tools'
import express from 'express'
import { createAgent } from 'langchain'
import { z } from 'zod'
import { transporter } from './mailservice.js'

const app = express()
app.use(express.json())



const searchTool = new TavilySearch({
    maxResults:5,
    topic:"general"
}) 

const emailSendTool = tool(
    async ({email,content})=>{
        const info = await transporter.sendMail({
          from: process.env.SMTP_USER,
          to: email,
          subject: 'Message from AI assistant',
          text: content,
        })
        return `email sent successfully to ${email} with message ID ${info.messageId}`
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

const checkpointer = new MemorySaver();
const model = new ChatGoogle({model:"gemini-2.5-flash"})

app.post("/chat",async(req,res)=>{
    const {prompt} = req.body
 
    const agent = createAgent({
        model,
        tools:[searchTool, emailSendTool],
        checkpointer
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
    }
    ,

        {
            configurable:{thread_id:"vishvjeet"}
        }

)



return res.json(result.messages[result.messages.length-1].content)
}) 

const port = 5000



app.listen(port,()=>console.log(`server is running ${port}`))   
