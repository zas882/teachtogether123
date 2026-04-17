# Teach Together MVP

Frontend-first Next.js MVP for matching Texas K-12 teachers into teaching teams and connecting them with college students for classroom support.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## What's mocked

- No real auth (demo teacher persisted in `localStorage`)
- Mock matching algorithms in `lib/mockApi/matchTeachers.ts` and `lib/mockApi/matchStudents.ts`
- Mock chat and support-request scheduling in `lib/mockApi/chat.ts` and `lib/mockApi/schedule.ts`
- Mock shared drive (link/file metadata only; no real file storage)
- Published resources feed with 36 seeded mock resources
- Mentor discovery with seeded mentor teacher profiles
- Mock video call flow with `/call/[roomId]`
- Local persistence namespace: `teachTogether.v1.*`

## 2-3 minute demo path

1. Open `/` and click **Get Started**.
2. Complete onboarding (`/onboarding`) and click **Find my team**.
3. Watch matching loader (`/matching`) and open the dashboard.
4. Team tab: send a chat message and add a link/file in Shared Drive.
5. Classroom Support: filter/search students, open one, click **Match**, send a message, and schedule support.
6. Resources tab: filter published resources and click **Save to my team drive**.
7. Explore Teachers tab: open mentor profile and click **Request mentorship call**.
8. Team tab: click **Start Video Call**, create a mock call, and end call back to dashboard.
9. Profile tab: use **Reset demo data** to reseed the demo.
