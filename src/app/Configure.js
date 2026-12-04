import { DateTimePicker, Host } from '@expo/ui/jetpack-compose';
import { useNavigation } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Alert, Modal, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { allRows, clearConfig, initDatabase, setNotif } from '../../db_manager/configStorage';
import { clearDatabase, weeklyAccomplished } from '../../db_manager/goalsStorage';
import { Notify, firstDailyReminder, getUserPermission } from './Notifications';
import { shareDailyGoalsWithConfig } from './index';


let showPerce = false;
let dailyGoals = shareDailyGoalsWithConfig();

console.log(dailyGoals)

function changeShowPerc() {
    // console.log("Before " + showPerce)
    showPerce = !showPerce;
    // console.log("After " + showPerce)
}

export function showPercent() {
    return showPerce;
}

function Configure({ route }) {

    initDatabase();
    allRows();
    const [showModal, setShowModal] = useState(false);
    const [showModalStats, setShowModalStats] = useState(false);
    const [getNotified, setGetNotified] = useState(false);
    const [firstTime, setFirstTime] = useState();
    const [lastTime, setLastTime] = useState()
    const [buttonState, setButtonState] = useState(showPerce.toString());
    const [totalGoals, setTotalGoals] = useState(0);
    const [accomplishedGoals, setAccomplishedGoals] = useState(0);
    // const dailyGoals = getCurrentDailyGoals();
    // console.log(route);

    async function setUpNotification() {

        // console.log(getNotified)
        if (getNotified) {
            const firstN = firstTime.toTimeString().slice(0, 5);
            const lastN = lastTime.toTimeString().slice(0, 5);
            setNotif(firstN, lastN);

            //There's probably a cleaner way to do this, but for now I'll just go with this
            Notify();
            getUserPermission();
            firstDailyReminder();
        }
    }

    async function getProgress() {
        const day = new Date();
        let currentDay = day.getDate();
        weeklyAccomplished(currentDay);
    }

    const ShowPercentage = () => {
        return (

            <TouchableOpacity
                style={styles.buttons}
                onPress={
                    () => {
                        allRows();

                        changeShowPerc();
                        setButtonState(showPerce.toString());
                    }
                }>
                <Text>{buttonState}</Text>

            </TouchableOpacity>
            // <Button
            //     onPress={
            //         () => {
            //             allRows();

            //             changeShowPerc();
            //             setButtonState(showPerce.toString());
            //         }
            //     }
            //     title={buttonState}
            // />

        )

    }

    const ReturnHome = () => {
        const navigation = useNavigation();

        return (
            <Pressable
                onPress={() =>
                    navigation.navigate("index")
                }
            >
                <SymbolView
                    name={{ ios: 'arrow.backward', android: 'arrow_back', web: 'arrow_back' }}
                    tintColor="#36454F"
                    size={20}
                />
            </Pressable>
        );
    }

    return (
        // https://stackoverflow.com/questions/34698616/react-native-scrollview-snapping-back-to-top-after-release
        <SafeAreaProvider style={styles.container}>
            <SafeAreaView style={styles.container}>
                <ReturnHome />

                <View>
                    <TouchableOpacity
                        style={styles.buttons}
                        onPress={() => setShowModal(true)}
                    >
                        <Text>Configure notifications</Text>
                    </TouchableOpacity>
                    {/* <Button
                        onPress={() => setShowModal(true)}
                        title="Do you want notifications?"
                    /> */}

                    <TouchableOpacity
                        style={styles.buttons}

                        onPress={() => setUpNotification()}

                    >
                        <Text>Set notification</Text>
                    </TouchableOpacity>
                    {/* <Button
                        onPress={() => setUpNotification()}
                        title="Set notification"

                    /> */}

                    <ShowPercentage />


                    <TouchableOpacity
                        style={styles.buttons}

                        onPress={() => clearDatabase()}

                    >
                        <Text>Clear goals</Text>
                    </TouchableOpacity>
                    {/* <Button
                        onPress={() => clearDatabase()}
                        title="Clear goals"
                    /> */}


                    <TouchableOpacity
                        style={styles.buttons}

                        onPress={() => clearConfig()}

                    >
                        <Text>Clear notifications</Text>
                    </TouchableOpacity>
                    {/* <Button
                        onPress={() => clearConfig()}
                        title="Clear notifications"
                    /> */}

                    <TouchableOpacity
                        style={styles.buttons}

                        onPress={async () => {
                            //so many side effects...
                            setShowModalStats(!showModalStats);
                            const currentDate = new Date();
                            let dayNum = currentDate.getDay();
                            let tasks = await weeklyAccomplished(dayNum);
                            console.log("Tasks " + JSON.stringify(tasks))
                            setAccomplishedGoals(tasks[0]);
                            setTotalGoals(tasks[1]);
                            console.log("Tasks " + accomplishedGoals + " " + totalGoals)
                        }}
                    >
                        <Text>Check weekly progress</Text>
                    </TouchableOpacity>
                    {/* <Button
                        onPress={async () => {
                            //so many side effects...
                            setShowModalStats(!showModalStats);
                            const currentDate = new Date();
                            let dayNum = currentDate.getDay();
                            let tasks = await weeklyAccomplished(dayNum);
                            console.log("Tasks " + JSON.stringify(tasks))
                            setAccomplishedGoals(tasks[0]);
                            setTotalGoals(tasks[1]);
                            console.log("Tasks " + accomplishedGoals + " " + totalGoals)
                        }}
                        title="Check weekly progress"
                    /> */}

                    <Modal
                        animationType='fade'
                        transparent={true}
                        visible={showModal}
                        onRequestClose={() => {
                            Alert.alert('Modal has been closed.');
                            setShowModal(!showModal);
                        }}
                    >
                        <View>
                            <Pressable
                                onPress={() =>
                                // navigation.navigate("index")
                                {
                                    setShowModal(!showModal)
                                    setGetNotified(true)
                                }

                                }
                            >
                                <SymbolView
                                    name={{ ios: 'arrow.backward', android: 'arrow_back', web: 'arrow_back' }}
                                    tintColor="#36454F"
                                    size={20}
                                />
                            </Pressable>

                            <Text>First notification of the day</Text>

                            <Host
                                matchContents={{ vertical: true }}
                                style={{ width: '70%' }}
                            >
                                <DateTimePicker
                                    onDateSelected={date => {
                                        if (date !== null) {
                                            setFirstTime(date);
                                        }
                                    }}
                                    displayedComponents='hourAndMinute'
                                    initialDate={firstTime}
                                    variant='picker'
                                />
                            </Host>

                            <Text>Last notification of the day</Text>

                            <Host
                                matchContents={{ vertical: true }}
                                style={{ width: '70%' }}
                            >
                                <DateTimePicker
                                    onDateSelected={date => {
                                        if (date !== null) {
                                            setLastTime(date);
                                        }
                                    }}
                                    displayedComponents='hourAndMinute'
                                    initialDate={lastTime}
                                    variant='picker'
                                />
                            </Host>
                        </View>
                    </Modal>

                    <Modal
                        animationType='fade'
                        transparent={true}
                        visible={showModalStats}
                        onRequestClose={() => {
                            Alert.alert('Stats modal has been closed.');
                            setShowModalStats(!showModalStats);
                        }}
                    >
                        <View>
                            <Pressable
                                onPress={() => setShowModalStats(!showModalStats)}
                            >
                                <SymbolView
                                    name={{ ios: 'arrow.backward', android: 'close', web: 'close' }}
                                    tintColor="#36454F"
                                    size={20}
                                />
                            </Pressable>

                            <Text>Total Goals:</Text>
                            <Text>{totalGoals}</Text>

                            <Text>Accomplished Goals:</Text>
                            <Text>{accomplishedGoals}</Text>
                        </View>
                    </Modal>
                </View>

            </SafeAreaView >
        </SafeAreaProvider >

    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scroll: {
        flex: 1,
        paddingBottom: 50,
    },
    buttons: {
        margin: 3,
        borderWidth: 2,
    }
})


export default Configure;
