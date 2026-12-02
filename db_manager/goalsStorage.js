import * as SQLite from 'expo-sqlite';

const db_path = 'goals.db';


let db = null;

async function databaseInitialization() {
    if (!db) {
        db = await SQLite.openDatabaseAsync(db_path);
    }
    return db;
}

// db = databaseInitialization();

initDatabase();

export async function initDatabase() {
    db = await databaseInitialization();

    if (!db) {
        //await cannot be called outside of an async function
        // db = await SQLite.openDatabaseAsync('goals.db');
        await db.execAsync(`
        PRAGMA journal_mode = WAL;
        CREATE TABLE IF NOT EXISTS goals (
        id INTEGER PRIMARY KEY NOT NULL,
        goalText TEXT NOT NULL,
        date TEXT NOT NULL,
        accomplished INTEGER
        );
    `);
    }

    // console.log(db);
    return db;
}


export async function allRows() {
    const goals = await db.getAllAsync('SELECT * FROM goals');
    // console.log("Current goals: ", JSON.stringify(goals, null, 2));
};


export async function getGoal(id) {
    const goal = db.prepare('SELECT * FROM goals WHERE goals.id=?', [id]);
    return goal;
};

export async function getAllGoalsDaily(date) {
    const db = await initDatabase();

    //I need to check to see if the date was already inserted, otherwise if I try to call for a date that is still empty it would break
    const exists = await db.getFirstAsync('SELECT EXISTS(SELECT 1 FROM goals WHERE date=?)', [date]);

    if (exists['EXISTS(SELECT 1 FROM goals WHERE date=?)'] === 1) {
        const allGoals = await db.getAllAsync('SELECT id, accomplished FROM goals WHERE goals.date=?', [date]);
        return allGoals;
    }else{
        return [];
    }
}

export async function setAccomplished(goalText, id) {
    await db.runAsync('UPDATE goals SET accomplished = CASE WHEN accomplished = 1 THEN 0 ELSE 1 END WHERE goals.goalText=? AND goals.id=?', [goalText, id])
    // console.log(goalText + "accomplished")
}

export async function getAccomplished(id) {
    //just figure out how to check out a column instead of just a row
    const accomp = await db.getFirstAsync('SELECT accomplished FROM goals WHERE goals.id=?', [id]);
    // console.log("Accomp  " + accomp.accomplished)
    return accomp.accomplished;
}

export async function weeklyAccomplished(n) {
    //https://stackoverflow.com/questions/54275458/sqlite-how-to-get-last-record
    const total = await db.getAllAsync('SELECT accomplished FROM goals ORDER BY rowid DESC LIMIT ?', [n]);
    var success = 0;
    var trackRecord = [];

    for (let i = 0; i < total.length; i++) {
        success = parseInt(total[i]['accomplished']) + success
    }
    trackRecord.push(success, total.length)

    return trackRecord;
}

export async function getGoalWithDate(date) {
    // Check if current day has already established goals
    const db = await initDatabase();

    const exists = await db.getFirstAsync('SELECT EXISTS(SELECT 1 FROM goals WHERE date=?)', [date]);

    const testGoals = await db.getAllAsync('SELECT goalText FROM goals WHERE date=?', [date]);

    if (testGoals.length > 0) { //automatically render the goals
        // console.log("here")

        const goalDates = await db.getAllAsync('SELECT * FROM goals WHERE goals.date=?', [date]);
        // console.log(goalDates);
        return goalDates;
    } else {
        console.log("Null")
        return null;
    }
    // if (exists['EXISTS(SELECT 1 FROM goals WHERE date=?)'] === 1) {

    //     const testGoals = await db.getAllAsync('SELECT goalText FROM goals WHERE date=?', [date]);

    //     if (testGoals.length > 0) { //automatically render the goals
    //         // console.log("here")

    //         const goalDates = await db.getAllAsync('SELECT * FROM goals WHERE goals.date=?', [date]);
    //         // console.log(goalDates);
    //         return goalDates;
    //     } else {
    //         console.log("Null")
    //         return null;
    //     }
    // } else {
    //     return null;
    // }
};

export async function setGoal(goalText, date, accomplished) {

    const result = await db.runAsync(
        'INSERT INTO goals (goalText, date, accomplished) VALUES (?,?,?);',
        [goalText, date, accomplished]
    );

    return result.lastInsertRowId;

};

export async function clearDatabase() {
    await db.runAsync('DELETE FROM goals;')

    console.log("Database cleaned")
}