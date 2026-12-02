import { SymbolView } from 'expo-symbols';
import { useCallback, useEffect, useState } from 'react';
import { Button, FlatList, Pressable, ScrollView, StatusBar, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
// import { isEnabled } from 'react-native/Libraries/Performance/Systrace';
import { NavigationContainer } from '@react-navigation/native';
import { useFocusEffect, useNavigation } from 'expo-router';
import { getAccomplished, getAllGoalsDaily, getGoalWithDate, initDatabase, setAccomplished, setGoal } from '../../db_manager/goalsStorage';
import { showPercent } from './Configure';


//this is gonna be junky and convoluted...
var userDailyGoals = []

const Main = () => {
    // const navigation = useNavigation(); //Broke the app, worry about it later
    // clearDatabase();
    // console.log(allRows());
    initDatabase();


    const [userGoal, setUserGoal] = useState();
    const [accomp, setAccomp] = useState({});
    const [allGoals, setAllGoals] = useState();
    const [dailyPercent, setDailyPercent] = useState();
    const [dailyGoals, setDailyGoals] = useState(userDailyGoals);

    //Use this new map use state to map each id to a switch
    // const { data: dailyGoals} = useQuery(['dailyGoals'], loadCurrentGoals);


    const day = new Date();




    let sqliteDay = day.toISOString().split('T')[0];
    let countPrev = 0;
    let countNext = 0;
    const [sqlDay, setSqlDay] = useState(sqliteDay);
    const [showPerc, setShowPerc] = useState();
    const [previousDay, setPreviousDay] = useState(new Date());
    const [futureDay, setFutureDay] = useState(new Date());


    //POTENTIAL SOLUTIONS:
    //Solution I'm inclined to go with:
    //


    useFocusEffect(
        useCallback(
            // loadCurrentGoals(),
            () => {
                loadDailyGoals();
                dailyGoalsPercentage();
                getGoalTrue();

            }, [])
    )

    useEffect(() => {
        setSqlDay(sqliteDay);
        supportPercent();
        // loadCurrentGoals();

        // prevDay();
    }, []);

    function prevDay() {
        //maybe try this with sql
        //Prev day doesn't exist in the db!!!!!!
        previousDay.setDate(previousDay.getDate() - 1);
        //This is necessary so one affects the other
        setFutureDay(previousDay)
        // futureDay = previousDay;

        console.log(previousDay.getDate() + " " + futureDay.getDate());
        setSqlDay(previousDay.toISOString().split('T')[0]);

        setDailyGoals([]);
        loadCurrentGoals();
        loadDailyGoals();
        dailyGoalsPercentage();
        GoalsList();


        // This is not the behaviour I want, I want the dailyGoals to change entirely
    }

    function nextDay() {

        // console.log(futureDay.getDate()+1)
        futureDay.setDate(futureDay.getDate() + 1);
        setPreviousDay(futureDay);
        // previousDay = futureDay;

        console.log(previousDay + " " + futureDay);

        setSqlDay(futureDay.toISOString().split('T')[0]);
        setDailyGoals([]);

        loadCurrentGoals();
        loadDailyGoals();
        dailyGoalsPercentage();
        GoalsList();

    }

    async function dailyGoalsPercentage() {

        const allDailyGoals = await getAllGoalsDaily(sqlDay);
        setAllGoals(allDailyGoals);
        let percentage = 0;
        for (let i = 0; i < allDailyGoals.length; i++) {
            percentage += allDailyGoals[i];
        }
        percentage = percentage / allDailyGoals.length;

        if (isNaN(percentage)) {
            percentage = 0;
        }

        setDailyPercent(percentage);
    }

    async function setGoalTrue(goalText, id) {
        setAccomplished(goalText, id);
        const accomplishment = await getAccomplished(id);
        setAccomp(prevState => ({
            ...prevState,
            [id]: accomplishment
        }));
        dailyGoalsPercentage();

        return accomp[id];

    }

    //what about getGoalTrue???
    async function getGoalTrue(){
        let todayGoals = await getAllGoalsDaily(sqlDay);
        // console.log("Todays's goals: "+ JSON.stringify(todayGoals) + " " + todayGoals.length); 
        // console.log("Test map "+ JSON.stringify(todayGoals[0]["id"]))
        for(let i = 0; i< todayGoals.length; i++){
            // console.log(i);
            setAccomp(prevState => ({
                ...prevState,
                [todayGoals[i]["id"]]: todayGoals[i]["accomplished"]
            }));
        }
    }


    const GoalDisplay = ({ goalText, id, accomplished }) => {
        // var goalAccomplished = getAccomplished(id);
        // console.log("In goal display " + JSON.stringify(goalAccomplished));
        // setAccompDaily(id);
        if(accomp.length === 0){
            getGoalTrue();
        }

        if (sqlDay != sqliteDay) {
            return (
                <View style={[accomp[id] ? styles.goalAccomp : styles.goalNotAccomp]}>
                    <Text>{goalText}</Text>
                </View>
            )
        } else {

            return (
                <View style={[accomp[id] ? styles.goalAccomp : styles.goalNotAccomp]}>
                    <Text>{goalText}</Text>

                    <Pressable
                        onPress={() =>
                            setGoalTrue(goalText, id)
                        }
                    >
                        <SymbolView
                            // [accomp[id] ? {android: 'check', web: 'check'} : {android: 'close', web: 'close'}]
                            name={accomp[id] ? { android: 'check', web: 'check' } : { android: 'close', web: 'close' }}
                            tintColor={accomp[id] ? '#00FF00' : '#FF0000'}
                            size={30}
                        />
                    </Pressable>
                    {/* <Switch

                        value={accomp[id] === 1}
                        trackColor={{ false: '#757577', true: '#91b0ff' }}
                        thumbColor={'#f5dd4b'}
                        onValueChange={() => setGoalTrue(goalText, id)}

                    /> */}
                </View>
            )
        }
    }

    //Since there's no goal on the first time, there'll be an uncaught promise
    async function loadCurrentGoals() {
        const currentGoals = await getGoalWithDate(sqlDay);
        setDailyGoals(currentGoals);
    }

    async function settingGoal() {
        if (userGoal != null) {
            await setGoal(userGoal, sqlDay, false);
        }
    }

    async function loadDailyGoals() {
        // await setGoal(userGoal, sqliteDay, false);
        const currentGoals = await getGoalWithDate(sqlDay);
        setDailyGoals(currentGoals);

    }



    function supportPercent() {
        const percentValue = showPercent();
        setShowPerc(percentValue);

    }

    function Percent() {
        // supportPercent()

        if (showPerc && dailyGoals.length > 0) {
            return (<Text>{dailyPercent}</Text>)

        } else {
            return (<View></View>)
        }

    }

    function ConfigureScreen() {
        const navigation = useNavigation();

        return (
            <Pressable
                onPress={() =>
                    navigation.navigate('Configure', { userDailyGoals: "dailyGoals" })
                }>
                <SymbolView
                    name={{ ios: 'settings', android: 'settings', web: 'settings' }}
                    size={40}
                />
            </Pressable>
        )
    }

    function GoalsList() {
        // loadCurrentGoals();
        if (dailyGoals == null) {
            return <View></View>
        } else {

            return (
                <FlatList
                    data={dailyGoals}
                    // renderItem={({ item }) => renderData(item)}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={({ item }) => <GoalDisplay goalText={item.goalText}
                        id={item.id}
                        accomplished={item.accomplished} />}
                />
            )
        }
    }



    return (

        <SafeAreaProvider style={styles.container}>
            <SafeAreaView>
                <ScrollView>

                    <NavigationContainer>
                        <ConfigureScreen />
                    </NavigationContainer>

                    <View>
                        <Percent />
                    </View>

                    <View style={styles.header}>
                        <Pressable
                            onPress={() => prevDay()}
                        >
                            <SymbolView
                                name={{ ios: 'arrow.backward', android: 'arrow_back', web: 'arrow_back' }}
                                tintColor="#36454F"
                                size={20}
                            />
                        </Pressable>
                        <Text> {sqlDay} </Text>

                        <Pressable
                            onPress={() => nextDay()}
                        >
                            <SymbolView
                                name={{ ios: 'arrow.forward', android: 'arrow_forward', web: 'arrow_forward' }}
                                tintColor="#36454F"
                                size={20}
                            />
                        </Pressable>

                    </View>

                    <View><Text>Set your goal:</Text></View>
                    <Pressable>


                        <TextInput
                            style={styles.input}
                            onChangeText={setUserGoal}
                            // onKeyPress={e => handleKeyPress(e)}
                            value={userGoal}
                        />
                        <Button
                            onPress={() => {
                                if (userGoal == "" || userGoal == null) {
                                    console.log("Empty input")
                                }
                                else if (sqlDay < sqliteDay) {
                                    console.log("Can't add goals to previous days")
                                }
                                else {
                                    settingGoal();
                                    loadDailyGoals();
                                    dailyGoalsPercentage();
                                }
                            }
                            }
                            title="Enter"
                        />

                        {/* <Button
                            onPress={()=> {
                                loadCurrentGoals(),
                                GoalsList()
                            }}
                            title="Display list"
                        /> */}


                    </Pressable>

                </ScrollView>

                <GoalsList />
                {/* <FlatList
                    data={dailyGoals}
                    // renderItem={({ item }) => renderData(item)}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={({ item }) => <GoalDisplay goalText={item.goalText}
                        id={item.id}
                        accomplished={item.accomplished} />}
                // extraData={dailyGoals}
                /> */}

            </SafeAreaView>
        </SafeAreaProvider>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: StatusBar.currentHeight,
    },
    input: {
        height: 40,
        margin: 12,
        borderWidth: 1,
        padding: 10,
    },
    header: {
        flexDirection: 'row',
    },
    goalNotAccomp: {
        backgroundColor: '#ff4500'
    },
    goalAccomp: {
        backgroundColor: '#adff2f'
    }
})

export function shareDailyGoalsWithConfig() {
    return userDailyGoals;
}

export default Main;