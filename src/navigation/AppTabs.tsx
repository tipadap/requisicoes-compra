import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/contexts/AuthContext";
import { colors } from "@/theme/colors";
import { canSeeAdmin, canSeeApprovals } from "@/utils/permissions";

import RequisitionListScreen from "@/screens/requisitions/RequisitionListScreen";
import NewRequisitionScreen from "@/screens/requisitions/NewRequisitionScreen";
import RequisitionDetailScreen from "@/screens/requisitions/RequisitionDetailScreen";
import ApprovalsScreen from "@/screens/approvals/ApprovalsScreen";
import AdminUsersScreen from "@/screens/admin/AdminUsersScreen";
import AdminUserFormScreen from "@/screens/admin/AdminUserFormScreen";
import AdminCategoriesScreen from "@/screens/admin/AdminCategoriesScreen";
import ReportsScreen from "@/screens/reports/ReportsScreen";
import ProfileScreen from "@/screens/profile/ProfileScreen";

const Tab = createBottomTabNavigator();
const RequisitionsStack = createNativeStackNavigator();
const ApprovalsStack = createNativeStackNavigator();
const AdminStack = createNativeStackNavigator();

function RequisitionsStackNavigator() {
  return (
    <RequisitionsStack.Navigator screenOptions={{ headerTintColor: colors.primary }}>
      <RequisitionsStack.Screen
        name="RequisitionList"
        component={RequisitionListScreen}
        options={{ title: "Minhas Requisições" }}
      />
      <RequisitionsStack.Screen
        name="NewRequisition"
        component={NewRequisitionScreen}
        options={{ title: "Nova Requisição" }}
      />
      <RequisitionsStack.Screen
        name="RequisitionDetail"
        component={RequisitionDetailScreen}
        options={{ title: "Detalhe da Requisição" }}
      />
    </RequisitionsStack.Navigator>
  );
}

function ApprovalsStackNavigator() {
  return (
    <ApprovalsStack.Navigator screenOptions={{ headerTintColor: colors.primary }}>
      <ApprovalsStack.Screen
        name="ApprovalsList"
        component={ApprovalsScreen}
        options={{ title: "Aprovações" }}
      />
      <ApprovalsStack.Screen
        name="RequisitionDetail"
        component={RequisitionDetailScreen}
        options={{ title: "Detalhe da Requisição" }}
      />
    </ApprovalsStack.Navigator>
  );
}

function AdminStackNavigator() {
  return (
    <AdminStack.Navigator screenOptions={{ headerTintColor: colors.primary }}>
      <AdminStack.Screen
        name="AdminUsers"
        component={AdminUsersScreen}
        options={{ title: "Usuários" }}
      />
      <AdminStack.Screen
        name="AdminUserForm"
        component={AdminUserFormScreen}
        options={{ title: "Novo Usuário" }}
      />
      <AdminStack.Screen
        name="AdminCategories"
        component={AdminCategoriesScreen}
        options={{ title: "Categorias" }}
      />
    </AdminStack.Navigator>
  );
}

export default function AppTabs() {
  const { profile } = useAuth();
  if (!profile) return null;

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarIcon: ({ color, size }) => {
          const icons: Record<string, keyof typeof Ionicons.glyphMap> = {
            Requisicoes: "document-text-outline",
            Aprovacoes: "checkmark-done-outline",
            Relatorios: "bar-chart-outline",
            Admin: "settings-outline",
            Perfil: "person-outline",
          };
          return <Ionicons name={icons[route.name] || "ellipse-outline"} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen
        name="Requisicoes"
        component={RequisitionsStackNavigator}
        options={{ title: "Requisições" }}
      />
      {canSeeApprovals(profile) && (
        <Tab.Screen
          name="Aprovacoes"
          component={ApprovalsStackNavigator}
          options={{ title: "Aprovações" }}
        />
      )}
      <Tab.Screen name="Relatorios" component={ReportsScreen} options={{ title: "Relatórios" }} />
      {canSeeAdmin(profile) && (
        <Tab.Screen name="Admin" component={AdminStackNavigator} options={{ title: "Admin" }} />
      )}
      <Tab.Screen name="Perfil" component={ProfileScreen} options={{ title: "Perfil" }} />
    </Tab.Navigator>
  );
}
