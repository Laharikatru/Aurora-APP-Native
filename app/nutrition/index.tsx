import React, { useMemo, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Modal
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { router } from 'expo-router';
import { Colors, FontSize, FontWeight, BorderRadius } from '../../constants/theme';
import { useAppStore } from '../../store';
import { NutritionEntry } from '../../types';

const MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack'] as const;
const MEAL_EMOJI: Record<string, string> = {
  breakfast: '🌅',
  lunch: '☀️',
  dinner: '🌙',
  snack: '🍎',
};

const COMMON_FOODS = [
  { name: 'Oatmeal', calories: 150, protein: 5, carbs: 27, fat: 3 },
  { name: 'Banana', calories: 90, protein: 1, carbs: 23, fat: 0 },
  { name: 'Chicken Breast', calories: 165, protein: 31, carbs: 0, fat: 4 },
  { name: 'Brown Rice (1 cup)', calories: 218, protein: 5, carbs: 46, fat: 2 },
  { name: 'Salad', calories: 80, protein: 3, carbs: 10, fat: 4 },
  { name: 'Greek Yogurt', calories: 130, protein: 17, carbs: 9, fat: 0 },
  { name: 'Eggs (2)', calories: 140, protein: 12, carbs: 2, fat: 10 },
  { name: 'Almonds (handful)', calories: 160, protein: 6, carbs: 6, fat: 14 },
];

export default function NutritionScreen() {
  const { nutritionEntries, addNutritionEntry, deleteNutritionEntry } = useAppStore();
  const today = format(new Date(), 'yyyy-MM-dd');

  const [showAdd, setShowAdd] = useState(false);
  const [mealType, setMealType] = useState<typeof MEAL_TYPES[number]>('breakfast');
  const [foodName, setFoodName] = useState('');
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [fat, setFat] = useState('');

  const todayEntries = useMemo(
    () => nutritionEntries.filter((e) => e.date === today),
    [nutritionEntries, today]
  );

  const totals = useMemo(() => todayEntries.reduce(
    (acc, e) => ({
      calories: acc.calories + e.calories,
      protein: acc.protein + e.protein,
      carbs: acc.carbs + e.carbs,
      fat: acc.fat + e.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  ), [todayEntries]);

  const calorieGoal = 2000;
  const calPct = Math.min(totals.calories / calorieGoal, 1);

  const handleAdd = () => {
    if (!foodName.trim()) return;
    addNutritionEntry({
      date: today,
      mealType,
      name: foodName.trim(),
      calories: parseInt(calories) || 0,
      protein: parseInt(protein) || 0,
      carbs: parseInt(carbs) || 0,
      fat: parseInt(fat) || 0,
    });
    setFoodName(''); setCalories(''); setProtein(''); setCarbs(''); setFat('');
    setShowAdd(false);
  };

  const handleQuickAdd = (food: typeof COMMON_FOODS[0]) => {
    setFoodName(food.name);
    setCalories(food.calories.toString());
    setProtein(food.protein.toString());
    setCarbs(food.carbs.toString());
    setFat(food.fat.toString());
  };

  return (
    <LinearGradient colors={['#0A0A14', '#141a0a']} style={styles.container}>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
              <Ionicons name="arrow-back" size={24} color={Colors.textSecondary} />
            </TouchableOpacity>
            <Text style={styles.pageTitle}>🥗 Nutrition</Text>
            <TouchableOpacity style={styles.addBtn} onPress={() => setShowAdd(true)}>
              <LinearGradient colors={[Colors.accentGreen, '#2d7a56']} style={styles.addBtnGrad}>
                <Ionicons name="add" size={22} color={Colors.white} />
              </LinearGradient>
            </TouchableOpacity>
          </View>

          {/* Calorie ring summary */}
          <View style={styles.summaryCard}>
            <LinearGradient colors={[Colors.accentGreenGlow, 'transparent']} style={styles.summaryGrad} />
            <View style={styles.summaryLeft}>
              <Text style={styles.summaryCalories}>{totals.calories}</Text>
              <Text style={styles.summaryUnit}>kcal today</Text>
              <View style={styles.calBar}>
                <View style={[styles.calBarFill, { width: `${calPct * 100}%` }]} />
              </View>
              <Text style={styles.calGoal}>{calorieGoal - totals.calories > 0
                ? `${calorieGoal - totals.calories} kcal remaining`
                : 'Goal reached!'}</Text>
            </View>
            <View style={styles.macros}>
              {[
                { label: 'Protein', value: totals.protein, color: Colors.primary, unit: 'g' },
                { label: 'Carbs', value: totals.carbs, color: Colors.accentAmber, unit: 'g' },
                { label: 'Fat', value: totals.fat, color: Colors.accentRose, unit: 'g' },
              ].map((m) => (
                <View key={m.label} style={styles.macroItem}>
                  <Text style={[styles.macroValue, { color: m.color }]}>{m.value}{m.unit}</Text>
                  <Text style={styles.macroLabel}>{m.label}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Meals by type */}
          {MEAL_TYPES.map((type) => {
            const meals = todayEntries.filter((e) => e.mealType === type);
            return (
              <View key={type} style={styles.mealSection}>
                <View style={styles.mealHeader}>
                  <Text style={styles.mealTitle}>
                    {MEAL_EMOJI[type]} {type.charAt(0).toUpperCase() + type.slice(1)}
                  </Text>
                  {meals.length > 0 && (
                    <Text style={styles.mealCals}>
                      {meals.reduce((a, b) => a + b.calories, 0)} kcal
                    </Text>
                  )}
                </View>
                {meals.length > 0 ? (
                  <View style={styles.mealList}>
                    {meals.map((entry) => (
                      <View key={entry.id} style={styles.mealItem}>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.mealName}>{entry.name}</Text>
                          <Text style={styles.mealMacros}>
                            P:{entry.protein}g · C:{entry.carbs}g · F:{entry.fat}g
                          </Text>
                        </View>
                        <Text style={styles.mealItemCals}>{entry.calories} kcal</Text>
                        <TouchableOpacity onPress={() => deleteNutritionEntry(entry.id)} style={styles.deleteBtn}>
                          <Ionicons name="trash-outline" size={16} color={Colors.textMuted} />
                        </TouchableOpacity>
                      </View>
                    ))}
                  </View>
                ) : (
                  <TouchableOpacity
                    style={styles.emptyMeal}
                    onPress={() => { setMealType(type); setShowAdd(true); }}
                  >
                    <Ionicons name="add" size={16} color={Colors.textMuted} />
                    <Text style={styles.emptyMealText}>Add {type}</Text>
                  </TouchableOpacity>
                )}
              </View>
            );
          })}

          <View style={{ height: 40 }} />
        </ScrollView>
      </SafeAreaView>

      {/* Add food modal */}
      <Modal visible={showAdd} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Food</Text>
              <TouchableOpacity onPress={() => setShowAdd(false)}>
                <Ionicons name="close" size={24} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>

            {/* Meal type */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 4 }}>
              <View style={styles.mealTypePicker}>
                {MEAL_TYPES.map((t) => (
                  <TouchableOpacity
                    key={t}
                    style={[styles.mealTypeChip, mealType === t && styles.mealTypeChipSelected]}
                    onPress={() => setMealType(t)}
                  >
                    <Text style={[styles.mealTypeText, mealType === t && { color: Colors.accentGreen }]}>
                      {MEAL_EMOJI[t]} {t}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            <TextInput
              style={styles.input}
              value={foodName}
              onChangeText={setFoodName}
              placeholder="Food name..."
              placeholderTextColor={Colors.textMuted}
              autoFocus
            />

            {/* Quick foods */}
            <Text style={styles.quickLabel}>Quick Add</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 4 }}>
              <View style={styles.quickFoods}>
                {COMMON_FOODS.map((f) => (
                  <TouchableOpacity
                    key={f.name}
                    style={styles.quickFoodChip}
                    onPress={() => handleQuickAdd(f)}
                  >
                    <Text style={styles.quickFoodName}>{f.name}</Text>
                    <Text style={styles.quickFoodCal}>{f.calories} kcal</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            <View style={styles.macroInputs}>
              {[
                { label: 'Calories', value: calories, setter: setCalories },
                { label: 'Protein (g)', value: protein, setter: setProtein },
                { label: 'Carbs (g)', value: carbs, setter: setCarbs },
                { label: 'Fat (g)', value: fat, setter: setFat },
              ].map((f) => (
                <View key={f.label} style={styles.macroInput}>
                  <Text style={styles.macroInputLabel}>{f.label}</Text>
                  <TextInput
                    style={styles.macroInputField}
                    value={f.value}
                    onChangeText={f.setter}
                    keyboardType="numeric"
                    placeholder="0"
                    placeholderTextColor={Colors.textMuted}
                  />
                </View>
              ))}
            </View>

            <TouchableOpacity onPress={handleAdd} activeOpacity={0.85}>
              <LinearGradient
                colors={[Colors.accentGreen, '#2d7a56']}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                style={styles.addFoodBtn}
              >
                <Text style={styles.addFoodBtnText}>Add Food</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 16, gap: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  backBtn: { width: 40, height: 40, justifyContent: 'center' },
  pageTitle: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  addBtn: { width: 44, height: 44, borderRadius: 22, overflow: 'hidden' },
  addBtnGrad: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  summaryCard: {
    backgroundColor: Colors.surface, borderRadius: BorderRadius.xl,
    padding: 20, borderWidth: 1, borderColor: Colors.cardBorder,
    flexDirection: 'row', gap: 20, overflow: 'hidden'
  },
  summaryGrad: { ...StyleSheet.absoluteFillObject },
  summaryLeft: { flex: 1, gap: 6 },
  summaryCalories: { fontSize: 42, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  summaryUnit: { fontSize: FontSize.sm, color: Colors.textMuted, marginTop: -8 },
  calBar: { height: 6, backgroundColor: Colors.cardBorder, borderRadius: 3, overflow: 'hidden' },
  calBarFill: { height: '100%', backgroundColor: Colors.accentGreen, borderRadius: 3 },
  calGoal: { fontSize: FontSize.xs, color: Colors.textMuted },
  macros: { justifyContent: 'space-around', gap: 12 },
  macroItem: { alignItems: 'center' },
  macroValue: { fontSize: FontSize.lg, fontWeight: FontWeight.bold },
  macroLabel: { fontSize: FontSize.xs, color: Colors.textMuted },
  mealSection: { gap: 8 },
  mealHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  mealTitle: { fontSize: FontSize.md, fontWeight: FontWeight.semibold, color: Colors.textPrimary },
  mealCals: { fontSize: FontSize.sm, color: Colors.textSecondary },
  mealList: {
    backgroundColor: Colors.surface, borderRadius: BorderRadius.lg,
    borderWidth: 1, borderColor: Colors.cardBorder, overflow: 'hidden'
  },
  mealItem: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 14, paddingVertical: 12,
    borderBottomWidth: 1, borderBottomColor: Colors.cardBorder
  },
  mealName: { fontSize: FontSize.md, color: Colors.textPrimary, fontWeight: FontWeight.medium },
  mealMacros: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 2 },
  mealItemCals: { fontSize: FontSize.sm, color: Colors.accentGreen, fontWeight: FontWeight.semibold },
  deleteBtn: { padding: 6 },
  emptyMeal: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    height: 44, borderRadius: BorderRadius.md, borderWidth: 1,
    borderColor: Colors.cardBorder, borderStyle: 'dashed'
  },
  emptyMealText: { fontSize: FontSize.sm, color: Colors.textMuted },
  modalOverlay: { flex: 1, backgroundColor: Colors.overlay, justifyContent: 'flex-end' },
  modalCard: {
    backgroundColor: Colors.surfaceElevated, borderTopLeftRadius: 24,
    borderTopRightRadius: 24, padding: 24, gap: 14,
    borderTopWidth: 1, borderColor: Colors.cardBorder, maxHeight: '85%'
  },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  modalTitle: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  mealTypePicker: { flexDirection: 'row', gap: 8 },
  mealTypeChip: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: BorderRadius.full,
    backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.cardBorder
  },
  mealTypeChipSelected: { borderColor: Colors.accentGreen, backgroundColor: Colors.accentGreenGlow },
  mealTypeText: { fontSize: FontSize.sm, color: Colors.textSecondary, textTransform: 'capitalize' },
  input: {
    backgroundColor: Colors.surface, borderRadius: BorderRadius.md,
    borderWidth: 1, borderColor: Colors.cardBorder,
    height: 50, paddingHorizontal: 14, color: Colors.textPrimary, fontSize: FontSize.md
  },
  quickLabel: { fontSize: FontSize.sm, color: Colors.textSecondary },
  quickFoods: { flexDirection: 'row', gap: 8 },
  quickFoodChip: {
    paddingHorizontal: 12, paddingVertical: 8, backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.cardBorder
  },
  quickFoodName: { fontSize: FontSize.xs, color: Colors.textPrimary },
  quickFoodCal: { fontSize: 10, color: Colors.textMuted },
  macroInputs: { flexDirection: 'row', gap: 10 },
  macroInput: { flex: 1, gap: 4 },
  macroInputLabel: { fontSize: FontSize.xs, color: Colors.textSecondary },
  macroInputField: {
    backgroundColor: Colors.surface, borderRadius: BorderRadius.md,
    borderWidth: 1, borderColor: Colors.cardBorder,
    height: 44, textAlign: 'center', color: Colors.textPrimary, fontSize: FontSize.md
  },
  addFoodBtn: { height: 52, borderRadius: BorderRadius.full, justifyContent: 'center', alignItems: 'center' },
  addFoodBtnText: { color: Colors.white, fontSize: FontSize.md, fontWeight: FontWeight.semibold },
});
