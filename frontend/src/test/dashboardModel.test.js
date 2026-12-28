import { describe, expect, it } from "vitest";
import { filterEvents, recentApplications, summarize } from "../routes/dashboardModel";
const events = [{id:1,name:"Cricket trials",sport:"Cricket",location:"Nashik",status:"APPLICATIONS_OPEN"},{id:2,name:"Football camp",sport:"Football",location:"Pune",status:"DRAFT"}];
describe("dashboard data model",()=>{
  it("sums verified API values",()=>{expect(summarize(events,{1:{totalApplications:6,pendingEvaluation:3},2:{totalApplications:4,pendingEvaluation:2}})).toMatchObject({totalApplications:10,pendingEvaluation:5,activeEvents:1,complete:true})});
  it("does not turn missing statistics into zeros",()=>{expect(summarize(events,{1:{totalApplications:6},2:null})).toMatchObject({totalApplications:null,complete:false})});
  it("returns zero for a verified empty workspace",()=>{expect(summarize([],{}).totalApplications).toBe(0)});
  it("filters by search and event status",()=>{expect(filterEvents(events,"  nashik ","APPLICATIONS_OPEN")).toEqual([events[0]]);expect(filterEvents(events,"cricket","DRAFT")).toEqual([])});
  it("sorts submissions across events",()=>{expect(recentApplications([[{applicationDate:"2026-01-01",applicationId:1}],[{applicationDate:"2026-02-02",applicationId:2}]],1)[0].applicationId).toBe(2)});
});
