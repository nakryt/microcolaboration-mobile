import Reactotron from "reactotron-react-native";

Reactotron.configure({
  name: "MicroCollab",
  host: "192.168.50.222",
  networking: true,
})
  .useReactNative()
  .connect();

console.tron = Reactotron;
