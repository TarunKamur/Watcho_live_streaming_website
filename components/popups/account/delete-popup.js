/*{
  type: "signin",
  isActive : true,
  title1 : "To access this feature please sign in",
  yesButton1 : "SignUp", 
  yesButtonTarget1 : navigateToSignup,
  yesButtonType:"primary",
  noButton1  : "SignIn",
  noButtontarget1 : navigateToSignIn,
  noButtonType:"secondary",
  close : false,
  closeTarget : handleClose
  topImgValue : 
}*/

import {
  Dialog,
  DialogTitle,
  DialogActions,
  Typography,
  ThemeProvider,
  createTheme,
  CssBaseline,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import styles from "@/components/popups/account/delete-popup.module.scss";
import Loader from "@/components/loader/loader.component";
export default function PopupModal({
  popupData,
  isSecondaryBtnDisable = false,
}) {
  const darkTheme = createTheme({
    palette: {
      mode: "dark",
    },
  });

  const handleClose = () => {
    popupData.closeTarget();
  };

  const yesButtonTarget1 = () => {
    popupData.yesButtonTarget1();
  };

  const noButtontarget1 = () => {
    popupData.noButtontarget1();
  };

  const handleDialog = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <ThemeProvider theme={darkTheme}>
      <Dialog
        open={popupData.isActive ? popupData.isActive : false}
        onClose={handleClose}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
        onClick={(e) => handleDialog(e)}
      >
        <div className={`${styles.modal_size}`}>
          <CssBaseline>
            <div className={`${styles.title}`}>
              {popupData.close && (
                <CloseIcon
                  className={`${styles.cross_icon}`}
                  onClick={handleClose}
                ></CloseIcon>
              )}
              {popupData.topImg && popupData.topImgValue && (
                <div className={`${styles.popup_topImg}`}>
                  <img src={popupData.topImgValue} />
                </div>
              )}
              <div className={`${styles.popup_title}`}>
                <h2>{popupData.title1}</h2>
              </div>
              {popupData.title2 && (
                <div className={`${styles.popup_title2}`}>
                  <h3>{popupData.title2}</h3>
                </div>
              )}
              {popupData?.description_title &&
                popupData?.description_points && (
                  <div className={`${styles.description}`}>
                    <div>{popupData.description_title}</div>
                    <ol className={styles.description_points_ul}>
                      {popupData.description_points.map((point, index) => (
                        <li key={index}>{`${point}`}</li>
                      ))}
                    </ol>
                  </div>
                )}
            </div>
            <div className={`${styles.btn}`}>
              {popupData.yesButton1 && (
                <button
                  className={`${styles.continue_btn} ${popupData.yesButtonType} `}
                  onClick={yesButtonTarget1}
                >
                  {popupData.yesButton1}
                </button>
              )}
              {popupData.noButton1 && (
                <button
                  className={`${styles.cancel} ${popupData.noButtonType} ${isSecondaryBtnDisable && styles.isDisabled}`}
                  onClick={noButtontarget1}
                  disabled={isSecondaryBtnDisable}
                >
                  {isSecondaryBtnDisable ? (
                    <Loader type="button" />
                  ) : (
                    popupData.noButton1
                  )}
                </button>
              )}
            </div>
          </CssBaseline>
        </div>
      </Dialog>
    </ThemeProvider>
  );
}
