# Quizzy

This is quizzy, a kahoot inspired platform. Users can create their own quizzes (WIP) and play them with friends (upcoming). There is also a dashboard where you can see some featured quizzys (upcoming)

## Current state 

Week 1:
As of now, I've added a decently safe authentication method. Users can register using a Username, E-Mail and Password. The password gets hashed when added to the db. The authentication is handled by access & refreshtokens. The accesstoken is valid for 15 minutes, whereas the refreshtoken is valid for 14 days. It is used to refresh the accesstoken once it expires. For security reasons the refreshtoken gets changed once it's used. I also worked on some pages, like the /edit page where you can create/edit your quizzys (frontend only).

![Screenshot of the create page](screenshots/editpage.png)

## Usage 
Run it locally using the following commands. Go to a folder and clone the repo first:
```
git clone github.com/BigB132/quiz-game
```

Then, open a terminal in the folder and run the following command to install all dependencies:
```
npm install
```

Finally run it!
```
node index.js
```

Made for Week 9 & 10 of Terra @ Hackclub