---
title: "TripAI (computer_apply)"
published: 2026-11-13
description: "Notes on a train-planning agent I forked. It finds routes in a local timetable, then checks fares and seat availability online."
category: "Open-source Notes"
tags: ["Agents"]
lang: en
---

TripAI is an open-source project by [yxy0708zzc](https://github.com/yxy0708zzc/computer_apply). I forked it to read through the implementation. My fork matches the upstream project.

Users can describe where they are going, when they want to travel, and what they prefer. The agent searches a local timetable for direct and connecting trains, then checks 12306 for availability and fares. The interface distinguishes routes that have been checked from timetable results that still need verification.

You can change dates and preferences in the chat or use the manual filters when you already know what you want. The backend is built with FastAPI and uses SQLite for stations, services, and fare data. The chat requires an OpenAI-compatible endpoint.

## “Can I leave after class on Friday?”

Suppose class ends at five, the earliest you can reach the station is six and you want to get home that night. Sorting by departure alone can hide a later train that arrives earlier. A connection adds another question about the time between trains.

Follow that request through the upstream code. Where do the time constraints enter the query? Which options come from the timetable? At what point does the page know whether a ticket is available?

[Upstream project](https://github.com/yxy0708zzc/computer_apply) · [My fork](https://github.com/Wch727/computer_apply)
