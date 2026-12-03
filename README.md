# Edarete Instructor — full stack (web)

The instructor side of the Edarete phone app (`../Edarete_Mobile_Instructor`), rebuilt for the web.

| Folder | What |
|---|---|
| `Edarete_Web_Instructor/` | React app (Vite, http://localhost:5180). It is the phone app's own code on a small React Native → HTML layer (`src/native/`). |
| `Edarete_Node_Instructor/` | Node + Express + MongoDB server (http://localhost:4000/api). It answers the same paths the phone app calls. |

## Run it (three terminals)

```bash
# 1. the database (leave it running)
cd Edarete_Node_Instructor
npm install
npm run db
#    first time only, in another terminal:  npm run db:init  then  npm run seed

# 2. the API
cd Edarete_Node_Instructor
npm run dev

# 3. the web app
cd Edarete_Web_Instructor
npm install
npm run dev            # open http://localhost:5180
```

Sign in as `hina.shah@itu.edu.pk` with code `123456` (development; the code is also printed in the API's console).

Details are in each folder's README:
- the web app's README covers what changed from React Native and the feature list with a test for each;
- the server's README covers the endpoints and where each lecture concept is used.
