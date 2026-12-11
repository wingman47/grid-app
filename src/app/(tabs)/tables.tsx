import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useState } from "react";
import { usePathname } from "expo-router";
import { FAB, Portal } from "react-native-paper";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import Animated, { FadeIn, FadeInRight } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { SpeedDialFab } from "../../components/SpeedDialFab";
import { CANVAS_BACKGROUND, MONO_FONT } from "../../constants/grid";
import { useTableStore } from "../../store/useTableStore";
import { ColumnType, UserTable } from "../../types/table";

const TABLE_COLORS = ["#16A34A", "#DC2626", "#DB2777", "#2563EB", "#D97706", "#7C3AED"];
const COL_TYPES: ColumnType[] = ["text", "number", "boolean", "datetime"];

// 3x3 Miniature Grid Tile (Frame 2)
function TableGridTile({
    table,
    onPress,
}: {
    table: UserTable;
    onPress: () => void;
}) {
    return (
        <Pressable
            onPressIn={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
            onPress={onPress}
            style={({ pressed }) => [
                styles.tileWrap,
                pressed && { transform: [{ scale: 0.96 }] },
            ]}
        >
            <View style={[styles.gridIconBox, { borderColor: `${table.color}88` }]}>
                {[0, 1, 2].map((r) => (
                    <View key={r} style={styles.miniRow}>
                        {[0, 1, 2].map((c) => (
                            <View
                                key={c}
                                style={[
                                    styles.miniCell,
                                    {
                                        backgroundColor:
                                            r === 0 ? table.color : `${table.color}AA`,
                                    },
                                ]}
                            />
                        ))}
                    </View>
                ))}
            </View>
            <Text style={styles.tileLabel} numberOfLines={1}>
                {table.name}
            </Text>
            <Text style={styles.tileSub}>
                {table.rows.length} rows · {table.columns.length} cols
            </Text>
        </Pressable>
    );
}

export default function TablesScreen() {
const pathname = usePathname();
const isFocused = pathname === "/tables";
const insets = useSafeAreaInsets();
const [fabOpen, setFabOpen] = useState(false);
    const { apps, tables, createApp, createTable, addRow, updateCell } =
        useTableStore();

    // 3-Level Navigation State
    const [activeAppId, setActiveAppId] = useState<string | null>(null);
    const [activeTableId, setActiveTableId] = useState<string | null>(null);

    // Modals
    const [appModalOpen, setAppModalOpen] = useState(false);
    const [newAppName, setNewAppName] = useState("");

    const [tableModalOpen, setTableModalOpen] = useState(false);
    const [newTableName, setNewTableName] = useState("");
    const [newTableColor, setNewTableColor] = useState(TABLE_COLORS[0]);
    const [draftCols, setDraftCols] = useState<{ name: string; type: ColumnType }[]>([
        { name: "Name", type: "text" },
        { name: "Value", type: "number" },
    ]);

    const activeApp = apps.find((a) => a.id === activeAppId) ?? null;
    const activeTable = tables.find((t) => t.id === activeTableId) ?? null;
    const appTables = tables.filter((t) => t.appId === activeAppId);

    const goBack = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        if (activeTableId) setActiveTableId(null);
        else if (activeAppId) setActiveAppId(null);
    };

    const handleQuickAddRow = () => {
        if (!activeTable) return;
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        const blank: Record<string, string | number | boolean> = {};
        activeTable.columns.forEach((c) => {
            blank[c.id] = c.type === "number" ? 0 : c.type === "boolean" ? false : "";
        });
        addRow(activeTable.id, blank);
    };

    const headerTitle = activeTable
        ? `${activeApp?.name} - ${activeTable.name}`
        : activeApp
            ? activeApp.name
            : "All the Apps";

    // Context-aware Speed-Dial actions per level
    const fabActions = activeTable
        ? [
            {
                id: "add_row",
                label: "Add Row",
                icon: "add-circle-outline" as const,
                onPress: handleQuickAddRow,
            },
        ]
        : activeApp
            ? [
                {
                    id: "new_table",
                    label: "New Table",
                    icon: "grid-outline" as const,
                    onPress: () => setTableModalOpen(true),
                },
            ]
            : [
                {
                    id: "new_app",
                    label: "New App",
                    icon: "apps-outline" as const,
                    onPress: () => setAppModalOpen(true),
                },
                {
                    id: "quick_table",
                    label: "New Table",
                    icon: "grid-outline" as const,
                    onPress: () => {
                        if (apps[0]) {
                            setActiveAppId(apps[0].id);
                            setTableModalOpen(true);
                        }
                    },
                },
            ];

    return (
        <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
            {/* Top Bar */}
            <View style={styles.topBar}>
                {activeAppId ? (
                    <Pressable onPress={goBack} hitSlop={12} style={styles.backBtn}>
                        <Ionicons name="chevron-back" size={20} color="#F4F4F5" />
                    </Pressable>
                ) : (
                    <View style={styles.backBtn} />
                )}
                <Text style={styles.headerTitle} numberOfLines={1}>
                    {headerTitle}
                </Text>
                <View style={styles.backBtn} />
            </View>

            {/* FRAME 1: All the Apps */}
            {!activeApp && (
                <Animated.ScrollView
                    entering={FadeIn.duration(160)}
                    contentContainerStyle={styles.appList}
                >
                    {apps.map((app) => {
                        const count = tables.filter((t) => t.appId === app.id).length;
                        return (
                            <Pressable
                                key={app.id}
                                onPressIn={() =>
                                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
                                }
                                onPress={() => setActiveAppId(app.id)}
                                style={({ pressed }) => [
                                    styles.appCard,
                                    pressed && { backgroundColor: "#1F2024" },
                                ]}
                            >
                                <View style={[styles.appAccentBar, { backgroundColor: app.accent }]} />
                                <View style={{ flex: 1 }}>
                                    <Text style={styles.appName}>{app.name}</Text>
                                    <Text style={styles.appMeta}>
                                        {count} {count === 1 ? "table" : "tables"}
                                    </Text>
                                </View>
                                <Ionicons
                                    name="chevron-forward"
                                    size={18}
                                    color="rgba(255,255,255,0.35)"
                                />
                            </Pressable>
                        );
                    })}
                </Animated.ScrollView>
            )}

            {/* FRAME 2: App -> 2-Column Color Table Grid */}
            {activeApp && !activeTable && (
                <Animated.ScrollView
                    entering={FadeInRight.duration(180)}
                    contentContainerStyle={styles.gridWrap}
                >
                    {appTables.map((tbl) => (
                        <TableGridTile
                            key={tbl.id}
                            table={tbl}
                            onPress={() => setActiveTableId(tbl.id)}
                        />
                    ))}
                </Animated.ScrollView>
            )}

            {/* FRAME 3: Full-Screen Tinted Spreadsheet */}
            {activeTable && (
                <Animated.ScrollView
                    entering={FadeInRight.duration(180)}
                    contentContainerStyle={styles.sheetWrap}
                >
                    <View
                        style={[
                            styles.spreadsheet,
                            { borderColor: `${activeTable.color}99` },
                        ]}
                    >
                        {/* Header Row */}
                        <View
                            style={[
                                styles.sheetRow,
                                { backgroundColor: activeTable.color },
                            ]}
                        >
                            {activeTable.columns.map((col, idx) => (
                                <View
                                    key={col.id}
                                    style={[
                                        styles.sheetCell,
                                        idx < activeTable.columns.length - 1 && styles.sheetColBorder,
                                    ]}
                                >
                                    <Text style={styles.sheetHeaderText} numberOfLines={1}>
                                        {col.name}
                                    </Text>
                                </View>
                            ))}
                        </View>

                        {/* Data Rows */}
                        {activeTable.rows.map((row) => (
                            <View
                                key={row.id}
                                style={[
                                    styles.sheetRow,
                                    { backgroundColor: `${activeTable.color}26` },
                                ]}
                            >
                                {activeTable.columns.map((col, idx) => (
                                    <View
                                        key={col.id}
                                        style={[
                                            styles.sheetCell,
                                            idx < activeTable.columns.length - 1 &&
                                            styles.sheetColBorder,
                                        ]}
                                    >
                                        {col.type === "boolean" ? (
                                            <Pressable
                                                onPress={() => {
                                                    Haptics.selectionAsync();
                                                    updateCell(
                                                        activeTable.id,
                                                        row.id,
                                                        col.id,
                                                        !row[col.id]
                                                    );
                                                }}
                                            >
                                                <Text style={styles.sheetCellText}>
                                                    {row[col.id] ? "✓ Yes" : "○ No"}
                                                </Text>
                                            </Pressable>
                                        ) : (
                                            <TextInput
                                                value={row[col.id] != null ? String(row[col.id]) : ""}
                                                onChangeText={(txt) =>
                                                    updateCell(
                                                        activeTable.id,
                                                        row.id,
                                                        col.id,
                                                        col.type === "number" ? Number(txt) || 0 : txt
                                                    )
                                                }
                                                keyboardType={
                                                    col.type === "number" ? "numeric" : "default"
                                                }
                                                placeholder="—"
                                                placeholderTextColor="rgba(255,255,255,0.3)"
                                                style={styles.sheetCellInput}
                                            />
                                        )}
                                    </View>
                                ))}
                            </View>
                        ))}
                    </View>
                </Animated.ScrollView>
            )}

            <Portal>
  <FAB.Group
    open={fabOpen}
    visible={isFocused}
    icon={fabOpen ? "close" : "plus"}
    style={{ paddingBottom: 64 + insets.bottom }}
    onStateChange={({ open }) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setFabOpen(open);
    }}
    actions={[
      {
        icon: "apps",
        label: "New App",
        onPress: () => setAppModalOpen(true),
      },
      {
        icon: "table-plus",
        label: "New Table",
        onPress: () => {
          if (!activeAppId && apps[0]) setActiveAppId(apps[0].id);
          setTableModalOpen(true);
        },
      },
    ]}
  />
</Portal>

            {/* New App Modal */}
            <Modal visible={appModalOpen} transparent animationType="fade">
                <View style={styles.modalOverlay}>
                    <View style={styles.modalCard}>
                        <Text style={styles.modalTitle}>New App</Text>
                        <TextInput
                            value={newAppName}
                            onChangeText={setNewAppName}
                            placeholder="e.g. Finance App"
                            placeholderTextColor="rgba(255,255,255,0.3)"
                            style={styles.modalInput}
                            autoFocus
                        />
                        <View style={styles.modalActions}>
                            <Pressable onPress={() => setAppModalOpen(false)}>
                                <Text style={styles.modalCancel}>Cancel</Text>
                            </Pressable>
                            <Pressable
                                style={styles.modalSave}
                                onPress={() => {
                                    if (!newAppName.trim()) return;
                                    Haptics.notificationAsync(
                                        Haptics.NotificationFeedbackType.Success
                                    );
                                    createApp(newAppName);
                                    setNewAppName("");
                                    setAppModalOpen(false);
                                }}
                            >
                                <Text style={styles.modalSaveText}>Create</Text>
                            </Pressable>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* New Table Modal (with Color Swatches) */}
            <Modal visible={tableModalOpen} transparent animationType="slide">
                <View style={styles.modalOverlay}>
                    <View style={styles.modalCard}>
                        <Text style={styles.modalTitle}>New Table</Text>
                        <TextInput
                            value={newTableName}
                            onChangeText={setNewTableName}
                            placeholder="Table name (e.g. Cardio Log)"
                            placeholderTextColor="rgba(255,255,255,0.3)"
                            style={styles.modalInput}
                            autoFocus
                        />

                        {/* Color Picker Row */}
                        <View style={styles.swatchRow}>
                            {TABLE_COLORS.map((c) => (
                                <Pressable
                                    key={c}
                                    onPress={() => {
                                        Haptics.selectionAsync();
                                        setNewTableColor(c);
                                    }}
                                    style={[
                                        styles.swatch,
                                        { backgroundColor: c },
                                        newTableColor === c && styles.swatchActive,
                                    ]}
                                />
                            ))}
                        </View>

                        {/* Columns */}
                        {draftCols.map((col, idx) => (
                            <View key={idx} style={styles.colDraftRow}>
                                <TextInput
                                    value={col.name}
                                    onChangeText={(txt) =>
                                        setDraftCols((prev) =>
                                            prev.map((c, i) => (i === idx ? { ...c, name: txt } : c))
                                        )
                                    }
                                    placeholder="Column name"
                                    placeholderTextColor="rgba(255,255,255,0.3)"
                                    style={[styles.modalInput, { flex: 1, marginBottom: 0 }]}
                                />
                                <Pressable
                                    style={styles.typeBtn}
                                    onPress={() => {
                                        Haptics.selectionAsync();
                                        const next =
                                            COL_TYPES[(COL_TYPES.indexOf(col.type) + 1) % COL_TYPES.length];
                                        setDraftCols((prev) =>
                                            prev.map((c, i) => (i === idx ? { ...c, type: next } : c))
                                        );
                                    }}
                                >
                                    <Text style={styles.typeBtnText}>{col.type}</Text>
                                </Pressable>
                            </View>
                        ))}

                        <Pressable
                            onPress={() =>
                                setDraftCols((prev) => [...prev, { name: "", type: "text" }])
                            }
                        >
                            <Text style={styles.addColLink}>+ Add Column</Text>
                        </Pressable>

                        <View style={styles.modalActions}>
                            <Pressable onPress={() => setTableModalOpen(false)}>
                                <Text style={styles.modalCancel}>Cancel</Text>
                            </Pressable>
                            <Pressable
                                style={[styles.modalSave, { backgroundColor: newTableColor }]}
                                onPress={() => {
                                    const valid = draftCols.filter((c) => c.name.trim());
                                    if (!activeAppId || !newTableName.trim() || !valid.length)
                                        return;
                                    Haptics.notificationAsync(
                                        Haptics.NotificationFeedbackType.Success
                                    );
                                    createTable(activeAppId, newTableName, newTableColor, valid);
                                    setNewTableName("");
                                    setTableModalOpen(false);
                                }}
                            >
                                <Text style={[styles.modalSaveText, { color: "#FFF" }]}>
                                    Create Table
                                </Text>
                            </Pressable>
                        </View>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: CANVAS_BACKGROUND },
    topBar: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        height: 52,
        paddingHorizontal: 14,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: "rgba(255,255,255,0.1)",
    },
    backBtn: { width: 32, alignItems: "flex-start" },
    headerTitle: {
        flex: 1,
        textAlign: "center",
        fontSize: 16,
        fontWeight: "700",
        color: "#F4F4F5",
    },
    appList: { padding: 16, gap: 12, paddingBottom: 100 },
    appCard: {
        flexDirection: "row",
        alignItems: "center",
        gap: 14,
        backgroundColor: "#18191C",
        borderRadius: 14,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: "rgba(255,255,255,0.1)",
        padding: 16,
    },
    appAccentBar: { width: 5, height: 34, borderRadius: 3 },
    appName: { fontSize: 16, fontWeight: "700", color: "#FAFAFA" },
    appMeta: { fontSize: 12, color: "rgba(255,255,255,0.45)", marginTop: 2 },
    gridWrap: {
        flexDirection: "row",
        flexWrap: "wrap",
        padding: 18,
        gap: 18,
        paddingBottom: 100,
    },
    tileWrap: {
        width: "46.5%",
        alignItems: "center",
        gap: 8,
    },
    gridIconBox: {
        width: "100%",
        aspectRatio: 1,
        borderRadius: 18,
        borderWidth: 2.5,
        backgroundColor: "#0B0B0D",
        padding: 8,
        gap: 5,
    },
    miniRow: { flex: 1, flexDirection: "row", gap: 5 },
    miniCell: { flex: 1, borderRadius: 4 },
    tileLabel: { fontSize: 14, fontWeight: "700", color: "#FAFAFA" },
    tileSub: {
        fontFamily: MONO_FONT,
        fontSize: 10,
        color: "rgba(255,255,255,0.45)",
    },
    sheetWrap: { padding: 14, paddingBottom: 100 },
    spreadsheet: {
        borderRadius: 14,
        borderWidth: 2,
        overflow: "hidden",
        backgroundColor: "#0D0E10",
    },
    sheetRow: {
        flexDirection: "row",
        borderBottomWidth: 1.5,
        borderBottomColor: "#0B0B0D",
    },
    sheetCell: { flex: 1, paddingHorizontal: 10, paddingVertical: 11 },
    sheetColBorder: { borderRightWidth: 1.5, borderRightColor: "#0B0B0D" },
    sheetHeaderText: {
        fontSize: 12,
        fontWeight: "700",
        color: "#FFFFFF",
    },
    sheetCellText: {
        fontFamily: MONO_FONT,
        fontSize: 12,
        color: "#FAFAFA",
    },
    sheetCellInput: {
        fontFamily: MONO_FONT,
        fontSize: 12,
        color: "#FAFAFA",
        padding: 0,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.72)",
        justifyContent: "center",
        padding: 20,
    },
    modalCard: {
        backgroundColor: "#16171A",
        borderRadius: 16,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: "rgba(255,255,255,0.14)",
        padding: 18,
        gap: 12,
    },
    modalTitle: { fontSize: 17, fontWeight: "700", color: "#FAFAFA" },
    modalInput: {
        backgroundColor: "#0D0E10",
        borderRadius: 10,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: "rgba(255,255,255,0.14)",
        paddingHorizontal: 12,
        paddingVertical: 10,
        color: "#FAFAFA",
        fontSize: 14,
    },
    swatchRow: { flexDirection: "row", gap: 10, paddingVertical: 4 },
    swatch: { width: 28, height: 28, borderRadius: 14 },
    swatchActive: { borderWidth: 2.5, borderColor: "#FFFFFF" },
    colDraftRow: { flexDirection: "row", gap: 8, alignItems: "center" },
    typeBtn: {
        backgroundColor: "#23252A",
        paddingHorizontal: 10,
        paddingVertical: 10,
        borderRadius: 8,
    },
    typeBtnText: {
        fontFamily: MONO_FONT,
        fontSize: 11,
        color: "#FAFAFA",
        textTransform: "uppercase",
    },
    addColLink: { fontSize: 13, fontWeight: "600", color: "#E5B95C" },
    modalActions: {
        flexDirection: "row",
        justifyContent: "flex-end",
        alignItems: "center",
        gap: 16,
        marginTop: 6,
    },
    modalCancel: { fontSize: 14, color: "rgba(255,255,255,0.55)" },
    modalSave: {
        backgroundColor: "#E5B95C",
        paddingHorizontal: 16,
        paddingVertical: 9,
        borderRadius: 10,
    },
    modalSaveText: { fontSize: 14, fontWeight: "700", color: "#0C0C0E" },
});