import React, { useEffect, useRef } from 'react';
import lottie from 'lottie-web';
 
const Lottieimage = ({ imagepath }) => {
  const animationContainer = useRef(null);
 
  useEffect(() => {
    if (animationContainer.current) {
      // Load the animation from the CDN JSON URL
      lottie.loadAnimation({
        container: animationContainer.current,
        renderer: 'svg',
        loop: true,
        autoplay: true,
        path: imagepath
      });
    }
  }, [imagepath]);
 
  return <div ref={animationContainer}></div>;
};
 
export default Lottieimage;