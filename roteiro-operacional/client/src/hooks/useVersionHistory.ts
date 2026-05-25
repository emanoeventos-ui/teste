import { useState, useCallback } from "react";

export interface DataVersion {
  id: string;
  timestamp: Date;
  data: any;
  source: "initial" | "upload" | "manual_edit";
  description: string;
  clientCount: number;
}

export function useVersionHistory(initialData: any) {
  const [versions, setVersions] = useState<DataVersion[]>([
    {
      id: "v1",
      timestamp: new Date(),
      data: initialData,
      source: "initial",
      description: "Dados iniciais",
      clientCount: initialData.clientes?.length || 0,
    },
  ]);

  const [currentVersionId, setCurrentVersionId] = useState("v1");

  const getCurrentData = useCallback(() => {
    const currentVersion = versions.find((v) => v.id === currentVersionId);
    return currentVersion?.data || initialData;
  }, [versions, currentVersionId, initialData]);

  const saveVersion = useCallback(
    (
      newData: any,
      source: "upload" | "manual_edit",
      description: string
    ) => {
      const newVersion: DataVersion = {
        id: `v${versions.length + 1}`,
        timestamp: new Date(),
        data: JSON.parse(JSON.stringify(newData)), // Deep copy
        source,
        description,
        clientCount: newData.clientes?.length || 0,
      };

      setVersions((prev) => [...prev, newVersion]);
      setCurrentVersionId(newVersion.id);

      // Salvar no localStorage para persistência
      try {
        localStorage.setItem(
          "dashboard_versions",
          JSON.stringify([...versions, newVersion])
        );
        localStorage.setItem("dashboard_current_version", newVersion.id);
      } catch (error) {
        console.warn("Não foi possível salvar versões no localStorage:", error);
      }

      return newVersion;
    },
    [versions]
  );

  const revertToVersion = useCallback((versionId: string) => {
    const version = versions.find((v) => v.id === versionId);
    if (version) {
      setCurrentVersionId(versionId);
      try {
        localStorage.setItem("dashboard_current_version", versionId);
      } catch (error) {
        console.warn("Não foi possível salvar versão atual no localStorage:", error);
      }
      return true;
    }
    return false;
  }, [versions]);

  const deleteVersion = useCallback((versionId: string) => {
    if (versionId === "v1") return false; // Não permitir deletar versão inicial

    setVersions((prev) => prev.filter((v) => v.id !== versionId));

    if (currentVersionId === versionId) {
      const firstVersion = versions[0];
      setCurrentVersionId(firstVersion.id);
      try {
        localStorage.setItem("dashboard_current_version", firstVersion.id);
      } catch (error) {
        console.warn("Não foi possível salvar versão atual no localStorage:", error);
      }
    }

    try {
      localStorage.setItem(
        "dashboard_versions",
        JSON.stringify(versions.filter((v) => v.id !== versionId))
      );
    } catch (error) {
      console.warn("Não foi possível atualizar versões no localStorage:", error);
    }

    return true;
  }, [versions, currentVersionId]);

  const getVersionDiff = useCallback(
    (versionId1: string, versionId2: string) => {
      const v1 = versions.find((v) => v.id === versionId1);
      const v2 = versions.find((v) => v.id === versionId2);

      if (!v1 || !v2) return null;

      const clientsAdded = v2.clientCount - v1.clientCount;
      const timeElapsed = new Date(v2.timestamp).getTime() - new Date(v1.timestamp).getTime();

      return {
        clientsAdded,
        timeElapsed,
        source: v2.source,
      };
    },
    [versions]
  );

  return {
    versions,
    currentVersionId,
    getCurrentData,
    saveVersion,
    revertToVersion,
    deleteVersion,
    getVersionDiff,
  };
}
