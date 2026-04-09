import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import Colors from '@/constants/Colors';

interface FlashSaleBannerProps {
  endDate: string;
  title?: string;
}

export default function FlashSaleBanner({ endDate, title = 'Flash Sale' }: FlashSaleBannerProps) {
  const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const timer = setInterval(() => {
      const diff = new Date(endDate).getTime() - Date.now();
      if (diff <= 0) {
        clearInterval(timer);
        return;
      }
      setTimeLeft({
        hours: Math.floor(diff / (1000 * 60 * 60)),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [endDate]);

  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <FontAwesome name="bolt" size={20} color={Colors.warning} />
        <Text style={styles.title}>{title}</Text>
        <View style={styles.timerRow}>
          <View style={styles.timeBox}><Text style={styles.timeText}>{pad(timeLeft.hours)}</Text></View>
          <Text style={styles.colon}>:</Text>
          <View style={styles.timeBox}><Text style={styles.timeText}>{pad(timeLeft.minutes)}</Text></View>
          <Text style={styles.colon}>:</Text>
          <View style={styles.timeBox}><Text style={styles.timeText}>{pad(timeLeft.seconds)}</Text></View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.danger,
    marginHorizontal: 16,
    borderRadius: 12,
    padding: 14,
    marginTop: 8,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  title: { color: '#FFF', fontSize: 16, fontWeight: '700', flex: 1 },
  timerRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  timeBox: {
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  timeText: { color: '#FFF', fontSize: 14, fontWeight: '700', fontVariant: ['tabular-nums'] },
  colon: { color: '#FFF', fontSize: 14, fontWeight: '700' },
});
