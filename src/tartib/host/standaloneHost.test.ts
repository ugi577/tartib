import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mockState = vi.hoisted(() => ({
  isNativePlatform: vi.fn<() => boolean>(),
  isPluginAvailable: vi.fn<(name: string) => boolean>(),
  cetakNative: vi.fn<(opsi: { namaDokumen: string }) => Promise<void>>(),
}));

vi.mock('@capacitor/core', () => ({
  Capacitor: {
    isNativePlatform: mockState.isNativePlatform,
    isPluginAvailable: mockState.isPluginAvailable,
  },
  registerPlugin: () => ({
    cetak: mockState.cetakNative,
  }),
}));

import { standaloneHost } from './standaloneHost';
import { KETERANGAN_PRINTER_ANDROID, keteranganPrinter, periksaDukunganBluetooth, periksaDukunganUsb } from '../lib/printer/webPrinterService';

interface ClassListMock {
  add: (...tokens: string[]) => void;
  remove: (...tokens: string[]) => void;
  contains: (token: string) => boolean;
}

function buatClassList(awal: string[] = []): ClassListMock {
  const set = new Set(awal);
  return {
    add: (...tokens) => tokens.forEach((t) => set.add(t)),
    remove: (...tokens) => tokens.forEach((t) => set.delete(t)),
    contains: (token) => set.has(token),
  };
}

function pasangDomMock() {
  const headChildren: Array<{ id: string; textContent: string; remove: () => void }> = [];
  const bodyClassList = buatClassList();
  const wrapperClassList = buatClassList();

  const bodyEl = { classList: bodyClassList, parentElement: null };
  const wrapperEl = { classList: wrapperClassList, parentElement: bodyEl };
  const sheetEl = { classList: buatClassList(), parentElement: wrapperEl };

  const listeners = new Map<string, Array<() => void>>();

  const docMock = {
    title: 'Tartib Uji',
    body: bodyEl,
    head: {
      appendChild: (node: { id: string; textContent: string; remove: () => void }) => {
        headChildren.push(node);
      },
    },
    getElementById: (id: string) => (id === 'print-ready-sheet' ? sheetEl : null),
    createElement: () => {
      const el = {
        id: '',
        textContent: '',
        remove: () => {
          const idx = headChildren.indexOf(el);
          if (idx >= 0) headChildren.splice(idx, 1);
        },
      };
      return el;
    },
  };

  const printSpy = vi.fn();
  const winMock = {
    print: printSpy,
    addEventListener: (ev: string, fn: () => void) => {
      const list = listeners.get(ev) ?? [];
      list.push(fn);
      listeners.set(ev, list);
    },
    setTimeout: (fn: () => void, _ms: number) => {
      void fn;
      return 1;
    },
    clearTimeout: () => {},
    removeEventListener: () => {},
  };

  vi.stubGlobal('document', docMock);
  vi.stubGlobal('window', winMock);

  return {
    headChildren,
    bodyClassList,
    wrapperClassList,
    printSpy,
    pancarAfterprint: () => {
      const list = listeners.get('afterprint') ?? [];
      listeners.delete('afterprint');
      list.forEach((fn) => fn());
    },
  };
}

describe('standaloneHost.cetak — cabang native vs browser', () => {
  beforeEach(() => {
    mockState.isNativePlatform.mockReset();
    mockState.isPluginAvailable.mockReset();
    mockState.cetakNative.mockReset();
    mockState.cetakNative.mockResolvedValue(undefined);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('memanggil plugin Cetak di APK native untuk kanvas dan membersihkan penanda setelah promise selesai', async () => {
    const dom = pasangDomMock();
    mockState.isNativePlatform.mockReturnValue(true);
    mockState.isPluginAvailable.mockReturnValue(true);

    let selesaikanNative!: () => void;
    mockState.cetakNative.mockImplementation(
      () =>
        new Promise<void>((resolve) => {
          selesaikanNative = resolve;
        }),
    );

    const janji = standaloneHost.cetak({
      jenis: 'kanvas',
      dokumen: 'kbm',
      judul: 'Jadwal KBM',
      kertas: 'f4',
      orientasi: 'landscape',
    });

    // Penanda @page & kelas cetak-lembar/cetak-jalur sudah terpasang sebelum dialog native selesai.
    expect(mockState.cetakNative).toHaveBeenCalledWith({ namaDokumen: 'Jadwal KBM' });
    expect(dom.printSpy).not.toHaveBeenCalled();
    expect(dom.headChildren).toHaveLength(1);
    expect(dom.headChildren[0].id).toBe('tartib-page');
    expect(dom.headChildren[0].textContent).toContain('@page');
    expect(dom.headChildren[0].textContent).toContain('330mm 215mm');
    expect(dom.bodyClassList.contains('cetak-lembar')).toBe(true);
    expect(dom.wrapperClassList.contains('cetak-jalur')).toBe(true);

    selesaikanNative();
    await janji;

    // Setelah promise selesai (tanpa afterprint), penanda dibersihkan.
    expect(dom.headChildren).toHaveLength(0);
    expect(dom.bodyClassList.contains('cetak-lembar')).toBe(false);
    expect(dom.wrapperClassList.contains('cetak-jalur')).toBe(false);
  });

  it('tetap membersihkan penanda kanvas bila plugin Cetak menolak', async () => {
    const dom = pasangDomMock();
    mockState.isNativePlatform.mockReturnValue(true);
    mockState.isPluginAvailable.mockReturnValue(true);
    mockState.cetakNative.mockRejectedValue(new Error('Layanan cetak gagal'));

    await expect(
      standaloneHost.cetak({
        jenis: 'kanvas',
        dokumen: 'struktur',
        judul: 'Struktur Panitia',
        kertas: 'a4',
        orientasi: 'portrait',
      }),
    ).rejects.toThrow('Layanan cetak gagal');

    expect(dom.headChildren).toHaveLength(0);
    expect(dom.bodyClassList.contains('cetak-lembar')).toBe(false);
    expect(dom.wrapperClassList.contains('cetak-jalur')).toBe(false);
  });

  it('memanggil plugin Cetak di APK native untuk dokumen non-kanvas', async () => {
    const dom = pasangDomMock();
    mockState.isNativePlatform.mockReturnValue(true);
    mockState.isPluginAvailable.mockReturnValue(true);

    await standaloneHost.cetak({ jenis: 'papanSop', sopId: 'sop-1' });

    expect(mockState.cetakNative).toHaveBeenCalledWith({ namaDokumen: 'Tartib Uji' });
    expect(dom.printSpy).not.toHaveBeenCalled();
  });

  it('memakai window.print() di browser untuk kanvas dan membersihkan pada afterprint', async () => {
    const dom = pasangDomMock();
    mockState.isNativePlatform.mockReturnValue(false);
    mockState.isPluginAvailable.mockReturnValue(false);

    const janji = standaloneHost.cetak({
      jenis: 'kanvas',
      dokumen: 'tiket',
      judul: 'Tiket Tamu',
      kertas: 'a5',
      orientasi: 'portrait',
    });

    expect(dom.printSpy).toHaveBeenCalledTimes(1);
    expect(mockState.cetakNative).not.toHaveBeenCalled();
    expect(dom.headChildren).toHaveLength(1);
    expect(dom.bodyClassList.contains('cetak-lembar')).toBe(true);
    expect(dom.wrapperClassList.contains('cetak-jalur')).toBe(true);

    dom.pancarAfterprint();
    await janji;

    expect(dom.headChildren).toHaveLength(0);
    expect(dom.bodyClassList.contains('cetak-lembar')).toBe(false);
    expect(dom.wrapperClassList.contains('cetak-jalur')).toBe(false);
  });

  it('memakai window.print() di browser untuk non-kanvas dan bila plugin Cetak tidak tersedia', async () => {
    const dom = pasangDomMock();
    mockState.isNativePlatform.mockReturnValue(false);
    mockState.isPluginAvailable.mockReturnValue(false);

    await standaloneHost.cetak({ jenis: 'lembarTugas', acaraId: 'a1', picNama: '' });
    expect(dom.printSpy).toHaveBeenCalledTimes(1);
    expect(mockState.cetakNative).not.toHaveBeenCalled();

    // Native tapi plugin Cetak tidak terdaftar → jatuh balik ke window.print()
    mockState.isNativePlatform.mockReturnValue(true);
    mockState.isPluginAvailable.mockReturnValue(false);
    await standaloneHost.cetak({ jenis: 'bukuAcara', acaraId: 'a1' });
    expect(dom.printSpy).toHaveBeenCalledTimes(2);
    expect(mockState.cetakNative).not.toHaveBeenCalled();
  });

  it('menyesuaikan keterangan & menonaktifkan Bluetooth/USB di webPrinterService saat native', () => {
    vi.stubGlobal('navigator', { bluetooth: {}, usb: {} });

    mockState.isNativePlatform.mockReturnValue(true);
    expect(keteranganPrinter(null)).toBe(KETERANGAN_PRINTER_ANDROID);
    expect(periksaDukunganBluetooth()).toBe(false);
    expect(periksaDukunganUsb()).toBe(false);

    mockState.isNativePlatform.mockReturnValue(false);
    expect(keteranganPrinter(null)).toBe('Dialog cetak sistem / Simpan sebagai PDF');
    expect(periksaDukunganBluetooth()).toBe(true);
    expect(periksaDukunganUsb()).toBe(true);
  });
});
