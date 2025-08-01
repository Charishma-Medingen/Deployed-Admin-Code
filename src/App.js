import React, { useEffect } from "react";
import {
  BrowserRouter as Router,
  Route,
  Routes,
  useNavigate,
} from "react-router-dom";
import Switch from "react-router-dom";
import withRouter from "react-router-dom";
import AddModal from "./components/common/AddModal";
import Sidebar from "./components/common/Sidebar";
import AuthIndex from "./screens/AuthIndex";
import MainIndex from "./screens/MainIndex";
import { checkLogin } from "./components/api";
import Cookies from "js-cookie";
import axios from "axios";
import { API_ENDPOINT } from "./components/api";

function urlB64ToUint8Array(base64String) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  return new Uint8Array(rawData.length).map((char, i) => rawData.charCodeAt(i));
}

function App(props) {
  const navigate = useNavigate();
  useEffect(() => {
    if (!checkLogin()) {
      console.log("not signedin");
      navigate("/sign-in");
    }
  }, [navigate]);


  const activekey = () => {
    var res = window.location.pathname;
    var baseUrl = process.env.PUBLIC_URL + "admin/";
    baseUrl = baseUrl.split("/");
    res = res.split("/");
    res = res.length > 0 ? res[baseUrl.length] : "/";
    res = res ? "/" + res : "/";
    const activeKey1 = res;
    return activeKey1;
  };
  console.log(activekey());
  if (
    activekey() === "/sign-in" ||
    activekey() === "/sign-up" ||
    activekey() === "/reset-password" ||
    activekey() === "/verification" ||
    activekey() === "/page-404"
  ) {
    return (
      <div id="medingen-layout" className="theme-blue">
        <AuthIndex />
      </div>
    );
  }

  const subscribeNotification = async (subscription) => {
    try {
      const token = Cookies.get("jwt_token");
      const response = await axios.post(
        `${API_ENDPOINT}save-subscription`,
        { subscription },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );
      if (response.status === 200) {
        console.log("User is subscribed:", subscription);
        return response.data;
      } else {
        throw new Error("Failed to update profile");
      }
    } catch (error) {
      console.error("Error subscribing user for notifications:", error);
      console.error(error);
      throw error;
    }
  };

  const requestNotificationPermission = async () => {
    if ("Notification" in window) {
      Notification.requestPermission().then((permission) => {
        if (permission === "granted") {
        } else {
        }
      });
    }

    if ("serviceWorker" in navigator) {
      // Check if service worker is ready
      const registration = await navigator.serviceWorker.ready;

      // Check for an existing subscription
      const existingSubscription =
        await registration.pushManager.getSubscription();

      if (!existingSubscription) {
        // If no existing subscription, create a new one
        const subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlB64ToUint8Array(
            "BNNlFfaKsEoVtmmMiHrbUSgyH1Qx1ae5sDoQjLlAcHOVmo2G_w9tonIWCWEqTyEfNKghhw2ozaypQYSWRaVJwvw"
          ),
        });

        console.log("User subscribed:", subscription);

        if (subscription) {
          const user = Cookies.get("jwt_token");
          if (user) {
            await subscribeNotification(subscription);
          }
        }
      } else {
        // If the subscription already exists, log it
        const subscription = existingSubscription;
        console.log("User is already subscribed:", existingSubscription);
        if (subscription) {
          const user = Cookies.get("jwt_token");
          if (user) {
            await subscribeNotification(subscription);
          }
        }
      }
    }
  };

  requestNotificationPermission();

  return (
    <div id="medingen-layout" className="theme-blue">
      <Sidebar activekey={activekey()} history={props.history} />
      <AddModal />
      <MainIndex activekey={activekey()} />
    </div>
  );
}
export default App;
