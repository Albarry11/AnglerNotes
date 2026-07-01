import {useEffect, useRef} from 'react';
import {
  accelerometer,
  setUpdateIntervalForType,
  SensorTypes,
} from 'react-native-sensors';
import {usePedometerStore} from '../store/usePedometerStore';

// Threshold for step detection (approximate for typical walking motion)
// Gravity is roughly 9.8. Walking generates peaks usually above 11.0 to 12.0.
const STEP_THRESHOLD = 11.5;
const STEP_DELAY_MS = 300; // Minimum time between steps

export const useGlobalPedometer = () => {
  const incrementSteps = usePedometerStore(state => state.incrementSteps);

  // Use refs to keep track of state inside the subscription without re-triggering
  const lastStepTime = useRef(0);
  const isHigh = useRef(false);

  useEffect(() => {
    // Update interval to 100ms (10Hz) to save battery but still detect steps
    setUpdateIntervalForType(SensorTypes.accelerometer, 100);

    const subscription = accelerometer.subscribe(({x, y, z}) => {
      // Calculate magnitude of the 3D vector
      const magnitude = Math.sqrt(x * x + y * y + z * z);

      if (magnitude > STEP_THRESHOLD && !isHigh.current) {
        // High peak detected
        isHigh.current = true;
      } else if (magnitude < 10.0 && isHigh.current) {
        // Drop after a peak (step completed)
        isHigh.current = false;

        const now = Date.now();
        if (now - lastStepTime.current > STEP_DELAY_MS) {
          incrementSteps(1);
          lastStepTime.current = now;
        }
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [incrementSteps]);
};
