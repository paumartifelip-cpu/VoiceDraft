import React, { useState } from 'react';
import { DocumentData, DocumentItem } from '../types';
import { Save, Plus, Trash2, FileText, Download, Share2 } from 'lucide-react';
import { generateProfessionalPDF, downloadPDF } from '../services/pdfService';

interface DocumentEditorProps {
  data: DocumentData;
  onUpdate: (data: DocumentData) => void;
  onReset: () => void;
}

export const DocumentEditor: React.FC<DocumentEditorProps> = ({ data, onUpdate, onReset }) => {
  const [editedData, setEditedData] = useState<DocumentData>(data);

  const handleChange = (field: keyof DocumentData, value: any) => {
    const newData = { ...editedData, [field]: value };
    
    // Recalcular total si cambian los items
    if (field === 'items') {
      newData.totalAmount = (value as DocumentItem[]).reduce((sum, item) => sum + item.total, 0);
    }
    
    setEditedData(newData);
  };

  const handleItemChange = (index: number, field: keyof DocumentItem, value: any) => {
    const newItems = [...editedData.items];
    const item = { ...newItems[index], [field]: value };
    
    // Recalcular total del item
    if (field === 'price' || field === 'quantity') {
      item.total = item.price * item.quantity;
    }
    
    newItems[index] = item;
    handleChange('items', newItems);
  };

  const addItem = () => {
    const newItem: DocumentItem = { description: '', quantity: 1, price: 0, total: 0 };
    handleChange('items', [...editedData.items, newItem]);
  };

  const removeItem = (index: number) => {
    const newItems = editedData.items.filter((_, i) => i !== index);
    handleChange('items', newItems);
  };

  const handleGeneratePDF = () => {
    const doc = generateProfessionalPDF(editedData);
    downloadPDF(doc, editedData.title.replace(/\s+/g, '_').toLowerCase());
  };

  const handleShare = async () => {
    const doc = generateProfessionalPDF(editedData);
    const blob = doc.output('blob');
    const file = new File([blob], `${editedData.title.replace(/\s+/g, '_').toLowerCase()}.pdf`, { type: 'application/pdf' });

    if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          files: [file],
          title: editedData.title,
          text: `Te envío el documento: ${editedData.title}`,
        });
      } catch (err) {
        console.error("Error sharing:", err);
      }
    } else {
      // Fallback: Copy summary to clipboard
      const summary = `${editedData.title}\nCliente: ${editedData.clientName}\nTotal: ${editedData.totalAmount} ${editedData.currency}`;
      navigator.clipboard.writeText(summary);
      alert("La función de compartir archivos no está disponible en este navegador. Se ha copiado un resumen al portapapeles.");
    }
  };

  return (
    <div className="w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-100 mb-20 lg:mb-0">
      <div className="bg-slate-900 p-6 text-white flex justify-between items-center">
        <div className="flex items-center space-x-3">
          <FileText className="w-6 h-6 text-indigo-400" />
          <h2 className="text-xl font-bold">Revisar Documento</h2>
        </div>
        <button 
          onClick={onReset}
          className="text-slate-400 hover:text-white text-sm transition-colors"
        >
          Empezar de nuevo
        </button>
      </div>

      <div className="p-8 space-y-8">
        {/* Transcription Preview */}
        {editedData.transcription && (
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Lo que la IA entendió</label>
            <p className="text-slate-600 text-sm italic leading-relaxed">
              "{editedData.transcription}"
            </p>
          </div>
        )}

        {/* Header Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Título del Documento</label>
            <input 
              type="text" 
              value={editedData.title}
              onChange={(e) => handleChange('title', e.target.value)}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Nombre del Cliente</label>
            <input 
              type="text" 
              value={editedData.clientName}
              onChange={(e) => handleChange('clientName', e.target.value)}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Empresa del Cliente</label>
            <input 
              type="text" 
              value={editedData.clientCompany || ''}
              onChange={(e) => handleChange('clientCompany', e.target.value)}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
            />
          </div>
        </div>

        {/* Items Table */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-slate-800">Conceptos y Precios</h3>
            <button 
              onClick={addItem}
              className="flex items-center space-x-1 text-indigo-600 hover:text-indigo-700 font-medium text-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Añadir concepto</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="py-3 text-xs font-bold text-slate-400 uppercase tracking-wider">Descripción</th>
                  <th className="py-3 text-xs font-bold text-slate-400 uppercase tracking-wider w-20">Cant.</th>
                  <th className="py-3 text-xs font-bold text-slate-400 uppercase tracking-wider w-32">Precio</th>
                  <th className="py-3 text-xs font-bold text-slate-400 uppercase tracking-wider w-32">Total</th>
                  <th className="py-3 w-10"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {editedData.items.map((item, idx) => (
                  <tr key={idx}>
                    <td className="py-4 pr-4">
                      <input 
                        type="text" 
                        value={item.description}
                        onChange={(e) => handleItemChange(idx, 'description', e.target.value)}
                        className="w-full bg-transparent outline-none text-slate-700"
                        placeholder="Ej: Servicio de consultoría"
                      />
                    </td>
                    <td className="py-4 pr-4">
                      <input 
                        type="number" 
                        value={item.quantity}
                        onChange={(e) => handleItemChange(idx, 'quantity', parseFloat(e.target.value))}
                        className="w-full bg-transparent outline-none text-slate-700"
                      />
                    </td>
                    <td className="py-4 pr-4">
                      <input 
                        type="number" 
                        value={item.price}
                        onChange={(e) => handleItemChange(idx, 'price', parseFloat(e.target.value))}
                        className="w-full bg-transparent outline-none text-slate-700"
                      />
                    </td>
                    <td className="py-4 font-medium text-slate-900">
                      {item.total.toFixed(2)} {editedData.currency}
                    </td>
                    <td className="py-4 text-right">
                      <button 
                        onClick={() => removeItem(idx)}
                        className="text-slate-300 hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Totals & Notes */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-slate-100">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Notas / Observaciones</label>
            <textarea 
              value={editedData.notes}
              onChange={(e) => handleChange('notes', e.target.value)}
              rows={4}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm"
              placeholder="Términos de pago, validez de la oferta..."
            />
          </div>
          <div className="bg-indigo-50 p-6 rounded-2xl flex flex-col justify-center items-end space-y-1">
            <span className="text-indigo-600 text-xs font-bold uppercase tracking-widest">Total Documento</span>
            <span className="text-4xl font-black text-indigo-900">
              {editedData.totalAmount.toFixed(2)} <span className="text-xl">{editedData.currency}</span>
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4 pt-4">
          <button 
            onClick={handleGeneratePDF}
            className="flex-1 bg-indigo-600 text-white py-4 px-6 rounded-2xl font-bold flex items-center justify-center space-x-2 hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
          >
            <Download className="w-5 h-5" />
            <span>Descargar PDF</span>
          </button>
          <button 
            onClick={handleShare}
            className="flex-1 bg-white text-slate-700 border-2 border-slate-100 py-4 px-6 rounded-2xl font-bold flex items-center justify-center space-x-2 hover:bg-slate-50 transition-all"
          >
            <Share2 className="w-5 h-5" />
            <span>Compartir</span>
          </button>
        </div>
      </div>
    </div>
  );
};
