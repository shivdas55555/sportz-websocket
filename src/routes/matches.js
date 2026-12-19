import {Router} from 'express';
import { createMatchSchema, listMatchesQuerySchema } from '../validation/matches.js';
import {matches} from"../db/schema.js";
import {db} from "../db/db.js"
import { getMatchStatus } from '../utils/match-status.js';
import { desc } from 'drizzle-orm';
export const matchRouter=Router();


const MAX_LIMIT=100;
matchRouter.get('/',async(req,res)=>{
  const parsed= listMatchesQuerySchema.safeParse(req.query);
  if(!parsed.success){
    res.status(400).json({error:'query error',details:JSON.stringify(parsed.error)})
  }
  try{
    const limit = Math.min(parsed.data.limit ?? 50 ,MAX_LIMIT);
    const data=await db
    .select()
    .from(matches)
    .orderBy(desc(matches.createdAt))
    .limit(limit)

    res.json({data});
  }
  catch(e){
   res.status(500).json({error:'Failed to List Matches'})
  }
})
matchRouter.post('/', async (req,res)=>{
  const parsed= await createMatchSchema.safeParseAsync(req.body);
  const {data:{startTime,endTime,homeScore,awayScore}}=await parsed;
  if(!parsed.success){
    res.status(400).json({error:'payload error',details:JSON.stringify(parsed.error)});
    
  }
  try{
  const [event]=await db.insert(matches).values({
    ...parsed.data,
    startTime:new Date(startTime),
    endTime:new Date(endTime),
    homwScore:homeScore ?? 0,
    awayScore:awayScore ?? 0,
    status: getMatchStatus(startTime,endTime)
  }).returning();

  res.status(201).json({data:event})
  }
  catch(e){
    res.status(500).json({error:'Failed To Create Match',details:JSON.stringify(e)})
  }
})