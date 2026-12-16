import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { createApi } from "../adapter";
import { AdapterProvider } from "../adapter/provider";
import { createMockBackend } from "../adapter/mock/backend";
import DashboardPage from "./DashboardPage";

// Chart rendering needs a real canvas, which jsdom does not provide.
// The charts themselves are not the behaviour under test here.
vi.mock("react-chartjs-2", () => ({
  Pie: () => null,
  Doughnut: () => null,
  Bar: () => null,
}));

describe("DashboardPage", () => {
  it("keeps all KPIs on one compact dashboard without the redundant Sosialisasi call-to-action", async () => {
    const api = createApi(createMockBackend());
    const sesi = await api.loginUser("admin01", "demo-ganti-saya");
    const docs = await api.getAllData(sesi);

    render(
      <AdapterProvider api={api}>
        <DashboardPage docs={docs} sesi={sesi} notify={vi.fn()} />
      </AdapterProvider>,
    );

    expect(await screen.findByText("Total User Aktif")).toBeInTheDocument();
    expect(screen.getByText("Total Dokumen")).toBeInTheDocument();
    expect(screen.getByText("Status Dokumen")).toBeInTheDocument();
    expect(screen.getByText("Jenis Dokumen")).toBeInTheDocument();
    expect(screen.getByText("Pemilik Dokumen")).toBeInTheDocument();
    expect(screen.getByText("Top 5 Sub Unit")).toBeInTheDocument();
    expect(screen.getByText("User per Bidang")).toBeInTheDocument();
    expect(screen.getByText("User per Unit")).toBeInTheDocument();

    expect(screen.queryByText("Lihat status baca dokumen per karyawan dan progres sosialisasi")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Sosialisasi Dokumen/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Statistik User" })).not.toBeInTheDocument();
  });
});
