import Box from "@mui/material/Box";
import Snackbar from "@mui/material/Snackbar";
import { actions, useStore } from "@/store/store";
import { useEffect, useState, useRef } from "react";

export default function PositionedNotificationbar() {
  const {
    state: { NotificationBar },
    dispatch,
  } = useStore();
  const [open, setOpenState] = useState(false);
  const [message, setMessage] = useState("");
  const timeoutRef = useRef(null);

  useEffect(() => {
    if (NotificationBar) {
      setOpenState(true);
      setMessage(NotificationBar.message);
      clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => {
        dispatch({ type: actions.NotificationBar, payload: null });
      }, 5000);
    } else {
      setOpenState(false);
      setMessage(null);
      clearTimeout(timeoutRef.current);
    }
  }, [NotificationBar]);

  useEffect(() => {
    return () => {
      clearTimeout(timeoutRef.current);
    };
  }, []);

  return (
    <Box sx={{ width: 500 }}>
      <Snackbar
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        open={open}
        message={message}
        key={{ vertical: "bottom", horizontal: "right" }}
      />
    </Box>
  );
}
