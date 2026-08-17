import React, { useState, useRef } from 'react';
import { Product } from '../types';
import {
  parseExcelFile,
  downloadProductExcelTemplate,
  ImportPreview,
} from '../utils/excelUtils';
import {
  X,
  FileSpreadsheet,
  Upload,
  Download,
  CheckCircle2,
  AlertTriangle,
  FileText,
  RefreshCw,
  PlusCircle,
  HelpCircle,
} from 'lucide-react';

interface ExcelImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportProducts: (importedProducts: Product[], updateExisting: boolean) => void;
  existingProductsCount: number;
}

export const ExcelImportModal: React.FC<ExcelImportModalProps> = ({
  isOpen,
  onClose,
  onImportProducts,
  existingProductsCount,
}) => {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [updateExisting, setUpdateExisting] = useState<boolean>(true);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileChange = async (selectedFile: File) => {
    if (!selectedFile) return;

    const validExts = ['.xlsx', '.xls', '.csv'];
    const hasValidExt = validExts.some((ext) => selectedFile.name.toLowerCase().endsWith(ext));

    if (!hasValidExt) {
      setError('Veuillez sélectionner un fichier Excel (.xlsx, .xls) ou CSV (.csv).');
      return;
    }

    setFile(selectedFile);
    setError(null);
    setLoading(true);

    try {
      const result = await parseExcelFile(selectedFile);
      setPreview(result);
    } catch (err: any) {
      setError(err.message || 'Erreur lors de l\'analyse du fichier Excel.');
      setPreview(null);
    } finally {
      setLoading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleConfirmImport = () => {
    if (!preview || preview.products.length === 0) return;
    onImportProducts(preview.products, updateExisting);
    handleReset();
    onClose();
  };

  const handleReset = () => {
    setFile(null);
    setPreview(null);
    setError(null);
    setLoading(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div
      id="excel-import-modal-overlay"
      className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4"
    >
      <div
        id="excel-import-modal-card"
        className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden"
      >
        {/* Modal Header */}
        <div className="p-4 bg-slate-900 text-white flex justify-between items-center border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-lg">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base leading-tight">Importer des Produits depuis Excel</h3>
              <p className="text-xs text-slate-400">
                Supporte les fichiers Excel (.xlsx, .xls) et CSV (.csv)
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              handleReset();
              onClose();
            }}
            className="text-slate-400 hover:text-white p-1 rounded-md transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {/* Top Info Banner & Template Download */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <HelpCircle className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
              <div className="text-xs text-slate-600">
                <span className="font-bold text-slate-900">Format recommandé : </span>
                Incluez les entêtes : <code className="bg-slate-200 px-1 py-0.5 rounded text-[11px] font-mono">Code</code>, <code className="bg-slate-200 px-1 py-0.5 rounded text-[11px] font-mono">Désignation</code>, <code className="bg-slate-200 px-1 py-0.5 rounded text-[11px] font-mono">Catégorie</code>, <code className="bg-slate-200 px-1 py-0.5 rounded text-[11px] font-mono">Prix Achat</code>, <code className="bg-slate-200 px-1 py-0.5 rounded text-[11px] font-mono">Prix Vente</code>, <code className="bg-slate-200 px-1 py-0.5 rounded text-[11px] font-mono">Stock</code>, <code className="bg-slate-200 px-1 py-0.5 rounded text-[11px] font-mono">Seuil</code>.
              </div>
            </div>
            <button
              onClick={downloadProductExcelTemplate}
              className="bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer shadow-2xs"
            >
              <Download className="w-3.5 h-3.5 text-emerald-600" />
              <span>Télécharger Modèle</span>
            </button>
          </div>

          {/* File Upload Drop Zone */}
          {!preview && !loading && (
            <div
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all flex flex-col items-center justify-center ${
                isDragging
                  ? 'border-indigo-500 bg-indigo-50/50'
                  : 'border-slate-300 hover:border-indigo-400 hover:bg-slate-50'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx, .xls, .csv"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && handleFileChange(e.target.files[0])}
              />
              <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mb-3">
                <Upload className="w-6 h-6" />
              </div>
              <p className="text-sm font-bold text-slate-800 mb-1">
                Glissez votre fichier Excel ici ou <span className="text-indigo-600 underline">Parcourir</span>
              </p>
              <p className="text-xs text-slate-500">Formats acceptés : .XLSX, .XLS, .CSV</p>
            </div>
          )}

          {/* Loading State */}
          {loading && (
            <div className="py-12 flex flex-col items-center justify-center text-slate-600 space-y-3">
              <RefreshCw className="w-8 h-8 text-indigo-600 animate-spin" />
              <p className="text-sm font-semibold">Analyse du fichier Excel en cours...</p>
            </div>
          )}

          {/* Error Alert */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-xl flex items-start gap-3 text-xs">
              <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Erreur d'importation</p>
                <p>{error}</p>
              </div>
            </div>
          )}

          {/* Preview Section */}
          {preview && (
            <div className="space-y-4">
              {/* File Info Bar */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-slate-50 border border-slate-200 p-3 rounded-lg gap-2">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-emerald-600" />
                  <span className="text-xs font-bold text-slate-800">{file?.name}</span>
                  <span className="text-[11px] text-slate-500">
                    ({Math.round((file?.size || 0) / 1024)} KB)
                  </span>
                </div>
                <button
                  onClick={handleReset}
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                >
                  Changer de fichier
                </button>
              </div>

              {/* Stats Summary */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 flex items-center gap-3">
                  <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
                  <div>
                    <div className="text-lg font-bold text-emerald-900 font-mono">
                      {preview.validRowsCount}
                    </div>
                    <div className="text-[11px] text-emerald-700 font-medium">
                      Produits prêts à être importés
                    </div>
                  </div>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
                  <div className="text-lg font-bold text-slate-800 font-mono">
                    {preview.totalRows}
                  </div>
                  <div className="text-[11px] text-slate-500 font-medium">Lignes dans le fichier</div>
                </div>

                {preview.invalidRowsCount > 0 && (
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 col-span-2 sm:col-span-1">
                    <div className="text-lg font-bold text-amber-900 font-mono">
                      {preview.invalidRowsCount}
                    </div>
                    <div className="text-[11px] text-amber-700 font-medium">Lignes ignorées / incomplètes</div>
                  </div>
                )}
              </div>

              {/* Import Strategy Option */}
              <div className="bg-indigo-50/60 border border-indigo-100 rounded-lg p-3.5 flex items-center justify-between">
                <div className="space-y-0.5">
                  <label className="text-xs font-bold text-slate-800 cursor-pointer flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={updateExisting}
                      onChange={(e) => setUpdateExisting(e.target.checked)}
                      className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 h-4 w-4"
                    />
                    <span>Mettre à jour si le produit existe déjà (Même Code)</span>
                  </label>
                  <p className="text-[11px] text-slate-500 pl-6">
                    Si coché, les prix et stocks des codes existants seront actualisés. Sinon, un nouveau code sera généré.
                  </p>
                </div>
              </div>

              {/* Data Preview Table */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Aperçu des Données à Importer ({preview.products.length})
                  </h4>
                </div>

                <div className="border border-slate-200 rounded-lg overflow-hidden max-h-56 overflow-y-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-100 text-slate-600 uppercase font-semibold sticky top-0 border-b border-slate-200">
                      <tr>
                        <th className="px-3 py-2">Code</th>
                        <th className="px-3 py-2">Désignation</th>
                        <th className="px-3 py-2">Catégorie</th>
                        <th className="px-3 py-2 text-right">P. Achat</th>
                        <th className="px-3 py-2 text-right">P. Vente</th>
                        <th className="px-3 py-2 text-center">Stock</th>
                        <th className="px-3 py-2">Unité</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {preview.products.slice(0, 50).map((p, idx) => (
                        <tr key={idx} className="hover:bg-slate-50">
                          <td className="px-3 py-1.5 font-mono font-bold text-slate-600">{p.code}</td>
                          <td className="px-3 py-1.5 font-semibold text-slate-900">{p.name}</td>
                          <td className="px-3 py-1.5 text-slate-500">{p.category}</td>
                          <td className="px-3 py-1.5 text-right font-mono text-slate-600">
                            {p.buyPrice.toLocaleString('fr-FR')} FCFA
                          </td>
                          <td className="px-3 py-1.5 text-right font-mono font-bold text-slate-900">
                            {p.sellPrice.toLocaleString('fr-FR')} FCFA
                          </td>
                          <td className="px-3 py-1.5 text-center font-mono font-bold text-indigo-600">
                            {p.stock}
                          </td>
                          <td className="px-3 py-1.5 text-slate-500">{p.unit}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {preview.products.length > 50 && (
                  <p className="text-[11px] text-slate-400 mt-1 italic text-right">
                    Affichage limité aux 50 premiers articles (sur {preview.products.length}).
                  </p>
                )}
              </div>

              {/* Warnings / Errors details */}
              {preview.errors.length > 0 && (
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 max-h-28 overflow-y-auto">
                  <p className="text-xs font-bold text-slate-700 mb-1">Remarques d'analyse :</p>
                  <ul className="text-[11px] text-slate-600 space-y-0.5 list-disc pl-4">
                    {preview.errors.map((err, i) => (
                      <li key={i}>{err}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              handleReset();
              onClose();
            }}
            className="px-4 py-2 border border-slate-300 text-slate-700 hover:bg-slate-100 rounded-lg text-xs font-medium cursor-pointer"
          >
            Annuler
          </button>

          {preview && preview.products.length > 0 && (
            <button
              type="button"
              onClick={handleConfirmImport}
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Valider et Importer ({preview.products.length} Produits)</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
