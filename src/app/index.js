import { SymbolView } from 'expo-symbols';
import { useCallback, useEffect, useState } from 'react';
import { FlatList, Pressable, ScrollView, StatusBar, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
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
    }, []);

    function prevDay() {
        //maybe try this with sql
        //Prev day doesn't exist in the db!!!!!!
        previousDay.setDate(previousDay.getDate() - 1);
        //This is necessary so one affects the other
        setFutureDay(previousDay);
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

    async function getGoalTrue() {
        let todayGoals = await getAllGoalsDaily(sqlDay);

        for (let i = 0; i < todayGoals.length; i++) {

            setAccomp(prevState => ({
                ...prevState,
                [todayGoals[i]["id"]]: todayGoals[i]["accomplished"]
            }));
        }
    }


    const GoalDisplay = ({ goalText, id, accomplished }) => {

        if (accomp.length === 0) {
            getGoalTrue();
        }

        if (sqlDay != sqliteDay) {
            return (
                <View style={styles.goal}>
                    <Text>{goalText}</Text>
                </View>
            )
        } else {

            return (
                <View style={styles.goal}>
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
                    style={styles.listStyle}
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
                                size={32}
                            />
                        </Pressable>
                        <Text style={styles.headerDate}> {sqlDay} </Text>

                        <Pressable
                            onPress={() => nextDay()}

                        >
                            <SymbolView
                                name={{ ios: 'arrow.forward', android: 'arrow_forward', web: 'arrow_forward' }}
                                tintColor="#36454F"
                                size={32}

                            />
                        </Pressable>

                    </View>

                    <View><Text style={styles.setGoal}>Set your goal:</Text></View>

                    <TextInput
                        style={styles.input}
                        onChangeText={setUserGoal}
                        // onKeyPress={e => handleKeyPress(e)}
                        value={userGoal}
                    />
                    <View style={styles.inputView}>


                        <View style={styles.buttonView}>
                            <TouchableOpacity
                                style={styles.button}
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
                                }}
                            >

                                <Text style={styles.buttonText}>ENTER</Text>
                            </TouchableOpacity>

                        </View>


                    </View>

                </ScrollView>

                <GoalsList />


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
        borderWidth: 2,
        padding: 10,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        borderWidth: 3,
        margin: 10
    },
    headerDate: {
        fontSize: 25,

    },
    setGoal: {
        textAlign: 'center',
        fontWeight: 'bold',
        fontSize: 20
    },
    goal:{
        backgroundColor: 'beige',
        flexDirection: 'row',
        justifyContent: 'space-between',

    },
    goalNotAccomp: {
        backgroundColor: '#ff4500'
    },
    goalAccomp: {
        backgroundColor: '#adff2f'
    },
    inputView: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    buttonView: {
        width: 100,
        height: 30,
        backgroundColor: 'beige',
        margin: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
    button: {
        justifyContent: 'center',
        alignItems: 'center',
        // alignItems: 'center'
    },
    buttonText:{
        fontSize: 15,

    },
    listStyle:{
        backgroundColor: 'white',
        borderWidth: 2
    }
})

export function shareDailyGoalsWithConfig() {
    return userDailyGoals;
}

export default Main;