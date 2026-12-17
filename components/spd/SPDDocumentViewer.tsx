import React from 'react';
import { ExpedienteAdministrativo } from '../../types/spdRiskManagement';

interface Props {
  expediente: ExpedienteAdministrativo;
  tipoDocumento: 'oficio_solicitud' | 'informe_tecnico' | 'oficio_conductor' | 'resolucion_exenta' | 'notificacion';
  onClose: () => void;
}

export const SPDDocumentViewer: React.FC<Props> = ({ expediente, tipoDocumento, onClose }) => {
  const [isExportingPDF, setIsExportingPDF] = React.useState(false);

  const getDocumentFileName = () => {
    const cleanFolio = expediente.folio.replace(/[^a-zA-Z0-9_-]/g, '_');
    switch (tipoDocumento) {
      case 'oficio_solicitud':
        return `Oficio_Solicitud_SPD_${cleanFolio}.pdf`;
      case 'informe_tecnico':
        return `Informe_Tecnico_Carabineros_${cleanFolio}.pdf`;
      case 'oficio_conductor':
        return `Oficio_Conductor_Carabineros_${cleanFolio}.pdf`;
      case 'resolucion_exenta':
        return `Resolucion_Exenta_SPD_${cleanFolio}.pdf`;
      case 'notificacion':
        return `Acta_Notificacion_${cleanFolio}.pdf`;
      default:
        return `Documento_${cleanFolio}.pdf`;
    }
  };

  const handleDownloadDirectPDF = async () => {
    setIsExportingPDF(true);
    try {
      const element = document.getElementById('spd-printable-sheet');
      if (!element) {
        window.print();
        return;
      }

      // Check if html2canvas and jspdf are loaded
      const html2canvas = (window as any).html2canvas;
      const jspdfModule = (window as any).jspdf;

      if (!html2canvas || !jspdfModule) {
        window.print();
        return;
      }

      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });

      const imgData = canvas.toDataURL('image/jpeg', 0.95);
      const { jsPDF } = jspdfModule;
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 210; // A4 width mm
      const pageHeight = 297; // A4 height mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      pdf.save(getDocumentFileName());
    } catch (err) {
      console.error('Error generating PDF with html2canvas:', err);
      // Fallback to system print dialog
      window.print();
    } finally {
      setIsExportingPDF(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const isBorrador = () => {
    if (tipoDocumento === 'oficio_solicitud') return !expediente.oficioSolicitud.despachado;
    if (tipoDocumento === 'informe_tecnico') return expediente.informeTecnico?.estadoVisacion !== 'visado';
    if (tipoDocumento === 'oficio_conductor') return !expediente.oficioConductor?.despachado;
    if (tipoDocumento === 'resolucion_exenta') return expediente.resolucionExenta?.estado !== 'emitida';
    return false;
  };

  const borrador = isBorrador();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#16191f]/70 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-[#ffffff] text-[#16191f] w-full max-w-4xl rounded-[12px] shadow-2xl border border-[#dde0e6] flex flex-col max-h-[92vh] overflow-hidden">
        
        {/* Top Control Bar (Non-printable) */}
        <div className="bg-[#f3f4f6] px-6 py-3.5 border-b border-[#dde0e6] flex items-center justify-between no-print shrink-0">
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono font-bold text-[#074ce0] bg-[#074ce0]/10 px-2.5 py-1 rounded-[6px]">
              {tipoDocumento === 'oficio_solicitud' && `OFICIO SPD: ${expediente.oficioSolicitud.numero}`}
              {tipoDocumento === 'informe_tecnico' && `INFORME TÉCNICO: ${expediente.informeTecnico?.numero || 'BORRADOR'}`}
              {tipoDocumento === 'oficio_conductor' && `OFICIO CONDUCTOR: ${expediente.oficioConductor?.numero || 'BORRADOR'}`}
              {tipoDocumento === 'resolucion_exenta' && `RESOLUCIÓN EXENTA: ${expediente.resolucionExenta?.numero || 'PROYECTO'}`}
              {tipoDocumento === 'notificacion' && `CONSTANCIA NOTIFICACIÓN: ${expediente.notificacion?.constanciaNumero || 'S/N'}`}
            </span>
            <span className="text-xs text-[#454c58] font-mono">
              Expediente: <strong className="text-[#16191f]">{expediente.folio}</strong>
            </span>
            {borrador && (
              <span className="text-[11px] font-bold text-amber-700 bg-amber-100 border border-amber-300 px-2 py-0.5 rounded-[4px] uppercase tracking-wider">
                Borrador no oficial
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadDirectPDF}
              disabled={isExportingPDF}
              className="px-3.5 py-1.5 bg-[#074ce0] text-white text-xs font-semibold rounded-[8px] hover:bg-[#053ec0] disabled:opacity-60 transition-colors flex items-center gap-1.5 shadow-xs"
              title="Descarga directa del archivo PDF oficial"
            >
              <span>{isExportingPDF ? '⏳' : '📥'}</span>
              <span>{isExportingPDF ? 'Generando PDF...' : 'Descargar PDF'}</span>
            </button>
            <button
              onClick={handlePrint}
              className="px-3.5 py-1.5 bg-[#ffffff] border border-[#dde0e6] text-xs font-semibold text-[#16191f] hover:bg-[#f3f4f6] rounded-[8px] transition-colors flex items-center gap-1.5 shadow-2xs"
              title="Abre el cuadro de diálogo de impresión del sistema"
            >
              <span>🖨️</span>
              <span>Imprimir</span>
            </button>
            <button
              onClick={onClose}
              className="px-3 py-1.5 bg-[#ffffff] border border-[#dde0e6] text-xs font-medium text-[#454c58] hover:text-[#16191f] rounded-[8px] transition-colors"
            >
              Cerrar
            </button>
          </div>
        </div>

        {/* Printable Document Sheet */}
        <div id="spd-printable-sheet" className="p-8 sm:p-12 overflow-y-auto font-sans leading-relaxed text-[13px] bg-[#ffffff] relative printable-area">
          
          {/* Watermark for drafts */}
          {borrador && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.04] select-none">
              <span className="text-7xl font-black text-black rotate-[-30deg] tracking-widest uppercase">
                BORRADOR DEMO
              </span>
            </div>
          )}

          {/* SIMULATED INTEGRATION NOTICE */}
          <div className="mb-6 p-2.5 bg-blue-50/70 border border-blue-200 rounded-[8px] text-[11px] text-blue-900 flex items-center justify-between no-print">
            <div className="flex items-center gap-2">
              <span className="font-bold">Demostración Funcional Ley N° 21.659:</span>
              <span>Firma electrónica avanzada, despacho oficial por oficina de partes y notificación certificada se encuentran simulados para esta presentación.</span>
            </div>
            <span className="text-[10px] font-mono text-blue-700 font-semibold uppercase">SPD · DS 209</span>
          </div>

          {/* 1. OFICIO SOLICITUD SPD */}
          {tipoDocumento === 'oficio_solicitud' && (
            <div className="space-y-6">
              {/* Header Republic of Chile / SPD */}
              <div className="border-b-2 border-[#16191f] pb-4 flex justify-between items-start">
                <div>
                  <h1 className="font-display font-extrabold text-sm tracking-tight text-[#16191f] uppercase">
                    República de Chile
                  </h1>
                  <h2 className="font-display font-bold text-xs text-[#454c58] uppercase">
                    Ministerio de Seguridad Pública
                  </h2>
                  <h3 className="text-xs text-[#074ce0] font-semibold">
                    Subsecretaría de Prevención del Delito
                  </h3>
                  <p className="text-[11px] text-[#454c58] mt-0.5">
                    División de Seguridad Privada · Depto. de Entidades Obligadas
                  </p>
                </div>
                <div className="text-right font-mono text-xs text-[#454c58]">
                  <p className="font-bold text-[#16191f] text-sm">{expediente.oficioSolicitud.numero}</p>
                  <p>EXPEDIENTE: {expediente.folio}</p>
                  <p className="mt-1">Santiago, {expediente.oficioSolicitud.fechaDespacho || 'Fecha pendiente de despacho'}</p>
                </div>
              </div>

              {/* Oficio Metadata Table */}
              <div className="bg-[#f3f4f6] p-4 rounded-[8px] border border-[#dde0e6] space-y-2 text-xs">
                <div className="grid grid-cols-4 gap-2">
                  <span className="font-bold text-[#454c58]">DE:</span>
                  <span className="col-span-3 text-[#16191f] font-semibold">
                    SUBSECRETARIO(A) DE PREVENCIÓN DEL DELITO (P.O. JEFE DIVISIÓN SEGURIDAD PRIVADA)
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  <span className="font-bold text-[#454c58]">A:</span>
                  <span className="col-span-3 text-[#16191f] font-semibold">
                    {expediente.oficioSolicitud.destinatario.toUpperCase()}
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  <span className="font-bold text-[#454c58]">MATERIA:</span>
                  <span className="col-span-3 text-[#16191f] font-bold">
                    {expediente.oficioSolicitud.materia}
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  <span className="font-bold text-[#454c58]">INSTALACIÓN:</span>
                  <span className="col-span-3 text-[#16191f]">
                    "{expediente.instalacion}" — {expediente.direccion}, comuna de {expediente.comuna}
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  <span className="font-bold text-[#454c58]">ENTIDAD JURÍDICA:</span>
                  <span className="col-span-3 text-[#16191f]">
                    {expediente.entidad} (RUT: {expediente.rut})
                  </span>
                </div>
              </div>

              {/* Body */}
              <div className="space-y-3 text-justify text-[#16191f]">
                <p>
                  1. De conformidad con lo establecido en el <strong>artículo 3° de la Ley N° 21.659 sobre Seguridad Privada</strong>, compete a esta Subsecretaría determinar y calificar a aquellas personas jurídicas de derecho público o privado que revistan la calidad de <em>entidades obligadas</em> a adoptar medidas de seguridad privada.
                </p>
                <p>
                  2. Conforme a los antecedentes aportados al expediente de la referencia, el establecimiento denominado <strong>"{expediente.instalacion}"</strong>, ubicado en <strong>{expediente.direccion}</strong>, comuna de <strong>{expediente.comuna}</strong>, perteneciente a la entidad <strong>{expediente.entidad}</strong>, presenta características de operación que ameritan la realización de un levantamiento pericial en terreno:
                </p>
                <div className="pl-4 border-l-2 border-[#074ce0] italic text-[#454c58] text-xs py-1 my-2">
                  "{expediente.motivo}"
                </div>
                <p>
                  3. En mérito de lo anterior, solicito a usted disponer la concurrencia de personal técnico especializado de la Autoridad Fiscalizadora a fin de aplicar rigurosamente la <strong>Matriz de Factores de Riesgo aprobada por Resolución Exenta N° 1.820 de esta Subsecretaría de Prevención del Delito</strong>, remitiendo a esta repartición el correspondiente <strong>Informe Técnico Pericial</strong> visado por la jefatura competente, conjuntamente con la matriz aplicada.
                </p>
                <p>
                  4. Se adjuntan al presente los siguientes antecedentes requeridos para la planificación de la inspección:
                </p>
                <ul className="list-disc pl-6 space-y-1 text-xs text-[#454c58]">
                  {expediente.antecedentesAdjuntos.map((ant, idx) => (
                    <li key={idx}>{ant}</li>
                  ))}
                </ul>
                <p className="pt-2">
                  Saluda atentamente a usted,
                </p>
              </div>

              {/* Signature Block */}
              <div className="pt-10 flex justify-between items-end">
                <div className="text-[11px] text-[#454c58]">
                  <p><strong>Unidad Solicitante:</strong> {expediente.unidadSolicitanteSPD}</p>
                  <p><strong>Responsable Técnico:</strong> {expediente.responsableSPD} ({expediente.correoContactoSPD})</p>
                  <p><strong>Distribución:</strong> Depto. Seguridad Privada Carabineros · Archivo SPD</p>
                </div>

                <div className="text-center font-sans">
                  <div className="w-56 border-t border-[#16191f] pt-2">
                    <p className="font-bold text-xs text-[#16191f]">FELIPE MORALES BRAVO</p>
                    <p className="text-[11px] text-[#454c58]">Analista de Seguridad Privada</p>
                    <p className="text-[10px] text-[#454c58]">Subsecretaría de Prevención del Delito</p>
                    <span className="inline-block mt-1 text-[9px] font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-[4px] border border-emerald-200">
                      Firma Electrónica Avanzada (Simulada)
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. INFORME TÉCNICO DE TERRENO */}
          {tipoDocumento === 'informe_tecnico' && (
            <div className="space-y-6">
              <div className="border-b-2 border-emerald-800 pb-4 flex justify-between items-start">
                <div>
                  <h1 className="font-display font-extrabold text-sm tracking-tight text-emerald-900 uppercase">
                    Carabineros de Chile
                  </h1>
                  <h2 className="font-display font-bold text-xs text-[#454c58] uppercase">
                    {expediente.informeTecnico?.unidad || 'Dirección de Seguridad Privada y Control de Armas'}
                  </h2>
                  <h3 className="text-xs text-emerald-800 font-semibold">
                    INFORME TÉCNICO DE INSPECCIÓN EN TERRENO (LEY N° 21.659)
                  </h3>
                </div>
                <div className="text-right font-mono text-xs text-[#454c58]">
                  <p className="font-bold text-[#16191f] text-sm">{expediente.informeTecnico?.numero || 'IT-CARAB-PENDIENTE'}</p>
                  <p>EXPEDIENTE: {expediente.folio}</p>
                  <p className="mt-1">Fecha de Emisión: {expediente.informeTecnico?.fechaEmision || 'En elaboración'}</p>
                </div>
              </div>

              {/* Status Badge */}
              <div className="flex items-center justify-between p-3 rounded-[8px] bg-[#f3f4f6] border border-[#dde0e6]">
                <div>
                  <span className="text-xs font-bold text-[#454c58] uppercase">Estado de Visación: </span>
                  <span className={`text-xs font-extrabold uppercase px-2.5 py-0.5 rounded-[4px] ${
                    expediente.informeTecnico?.estadoVisacion === 'visado'
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      : expediente.informeTecnico?.estadoVisacion === 'devuelto'
                      ? 'bg-red-100 text-red-800 border border-red-300'
                      : 'bg-amber-100 text-amber-800 border border-amber-300'
                  }`}>
                    {expediente.informeTecnico?.estadoVisacion || 'Pendiente de emisión'}
                  </span>
                </div>
                {expediente.informeTecnico?.visadoPor && (
                  <span className="text-xs text-[#454c58]">
                    Visado por: <strong className="text-[#16191f]">{expediente.informeTecnico.visadoPor}</strong> ({expediente.informeTecnico.fechaVisacion})
                  </span>
                )}
              </div>

              {/* Technical Result Banner */}
              <div className="p-4 bg-emerald-50/50 border border-emerald-200 rounded-[10px] grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                <div>
                  <span className="block text-[11px] font-bold text-[#454c58] uppercase">Puntaje Ponderado Res. 1820</span>
                  <span className="text-2xl font-black text-emerald-900 font-display">
                    {(expediente.informeTecnico?.puntajeTotal || expediente.matrizResult?.score || 0).toFixed(2)}
                  </span>
                  <span className="block text-[10px] text-[#454c58]">De 10.00 Puntos Máximos</span>
                </div>
                <div>
                  <span className="block text-[11px] font-bold text-[#454c58] uppercase">Nivel de Riesgo Técnico</span>
                  <span className={`text-xl font-black font-display uppercase ${
                    (expediente.informeTecnico?.nivelRiesgo || expediente.matrizResult?.classification) === 'Alto'
                      ? 'text-red-700'
                      : (expediente.informeTecnico?.nivelRiesgo || expediente.matrizResult?.classification) === 'Medio'
                      ? 'text-amber-700'
                      : 'text-emerald-700'
                  }`}>
                    {expediente.informeTecnico?.nivelRiesgo || expediente.matrizResult?.classification || 'S/I'}
                  </span>
                  <span className="block text-[10px] text-[#454c58]">Categoría Matriz SPD 1.820</span>
                </div>
                <div>
                  <span className="block text-[11px] font-bold text-[#454c58] uppercase">Funcionario Evaluador</span>
                  <span className="block text-xs font-bold text-[#16191f] mt-1">
                    {expediente.informeTecnico?.evaluadorGrado} {expediente.informeTecnico?.evaluadorNombre}
                  </span>
                  <span className="block text-[10px] text-[#454c58]">
                    Placa N° {expediente.informeTecnico?.evaluadorPlaca} · {expediente.informeTecnico?.unidad}
                  </span>
                </div>
              </div>

              {/* Factors Evaluated Table */}
              <div className="space-y-2">
                <h4 className="font-display font-bold text-xs uppercase text-[#16191f] tracking-wide">
                  1. Factores Evaluados en Terreno (Resolución Exenta N° 1.820 SPD)
                </h4>
                <div className="border border-[#dde0e6] rounded-[8px] overflow-hidden">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-[#f3f4f6] text-[#454c58] font-bold uppercase text-[10px] border-b border-[#dde0e6]">
                      <tr>
                        <th className="p-2.5">Factor</th>
                        <th className="p-2.5 text-center">Puntaje</th>
                        <th className="p-2.5 text-center">Pond.</th>
                        <th className="p-2.5 text-center">Contrib.</th>
                        <th className="p-2.5">Observación Registrada en Visita</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#dde0e6] text-[#16191f]">
                      {(expediente.informeTecnico?.factoresEvaluados || []).map((f, i) => (
                        <tr key={i} className="hover:bg-[#fcfcfd]">
                          <td className="p-2.5 font-medium">{f.factorNombre}</td>
                          <td className="p-2.5 text-center font-bold text-[#074ce0]">{f.puntaje}</td>
                          <td className="p-2.5 text-center text-[#454c58]">{f.ponderacion}%</td>
                          <td className="p-2.5 text-center font-semibold">{f.contribucion.toFixed(2)}</td>
                          <td className="p-2.5 text-[#454c58] text-[11px]">{f.observacion}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Findings & Measures */}
              <div className="space-y-2">
                <h4 className="font-display font-bold text-xs uppercase text-[#16191f] tracking-wide">
                  2. Resumen de Hallazgos y Vulnerabilidades Detectadas
                </h4>
                <div className="p-3.5 bg-[#fcfcfd] border border-[#dde0e6] rounded-[8px] text-xs text-[#16191f] leading-relaxed">
                  {expediente.informeTecnico?.resumenHallazgos || 'Sin observaciones registradas.'}
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="font-display font-bold text-xs uppercase text-[#16191f] tracking-wide">
                  3. Medidas Técnicas Recomendadas
                </h4>
                <ul className="list-disc pl-5 space-y-1 text-xs text-[#16191f]">
                  {(expediente.informeTecnico?.medidasSugeridas || []).map((m, idx) => (
                    <li key={idx}>{m}</li>
                  ))}
                </ul>
              </div>

              {/* Version Immutable Hash */}
              {expediente.informeTecnico?.versionInmutable && (
                <div className="p-3 bg-gray-50 border border-dashed border-gray-300 rounded-[6px] text-[10px] font-mono text-gray-600 flex justify-between items-center">
                  <span>Sello de Inmutabilidad Visado: <strong>{expediente.informeTecnico.versionInmutable.hashSnapshot}</strong></span>
                  <span>Timestamp: {new Date(expediente.informeTecnico.versionInmutable.fecha).toISOString()}</span>
                </div>
              )}
            </div>
          )}

          {/* 3. OFICIO CONDUCTOR CARABINEROS -> SPD */}
          {tipoDocumento === 'oficio_conductor' && expediente.oficioConductor && (
            <div className="space-y-6">
              <div className="border-b-2 border-emerald-900 pb-4 flex justify-between items-start">
                <div>
                  <h1 className="font-display font-extrabold text-sm tracking-tight text-emerald-900 uppercase">
                    Carabineros de Chile
                  </h1>
                  <h2 className="font-display font-bold text-xs text-[#454c58] uppercase">
                    Departamento de Seguridad Privada
                  </h2>
                </div>
                <div className="text-right font-mono text-xs text-[#454c58]">
                  <p className="font-bold text-[#16191f] text-sm">{expediente.oficioConductor.numero}</p>
                  <p>EXPEDIENTE: {expediente.folio}</p>
                  <p className="mt-1">Santiago, {expediente.oficioConductor.fechaDespacho || 'Pendiente de despacho'}</p>
                </div>
              </div>

              <div className="bg-[#f3f4f6] p-4 rounded-[8px] border border-[#dde0e6] space-y-2 text-xs">
                <div className="grid grid-cols-4 gap-2">
                  <span className="font-bold text-[#454c58]">DE:</span>
                  <span className="col-span-3 text-[#16191f] font-semibold">{expediente.oficioConductor.emisor}</span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  <span className="font-bold text-[#454c58]">A:</span>
                  <span className="col-span-3 text-[#16191f] font-semibold">{expediente.oficioConductor.destinatario}</span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  <span className="font-bold text-[#454c58]">REF:</span>
                  <span className="col-span-3 text-[#074ce0] font-mono font-bold">{expediente.oficioConductor.referencia}</span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  <span className="font-bold text-[#454c58]">MATERIA:</span>
                  <span className="col-span-3 text-[#16191f] font-bold">
                    Remite Informe Técnico Pericial de Terreno y Matriz de Factores de Riesgo Res. Ex. 1820
                  </span>
                </div>
              </div>

              <div className="space-y-3 text-justify text-[#16191f]">
                <p>
                  1. En cumplimiento a lo requerido mediante el oficio de la referencia, cúmpleme con remitir a usted el resultado de la visita pericial de inspección efectuada al establecimiento denominado <strong>"{expediente.instalacion}"</strong>, ubicado en <strong>{expediente.direccion}</strong>, comuna de <strong>{expediente.comuna}</strong>, correspondiente a la empresa <strong>{expediente.entidad}</strong>, RUT <strong>{expediente.rut}</strong>.
                </p>
                <div className="p-3.5 bg-emerald-50/70 border border-emerald-200 rounded-[8px] my-2 text-xs">
                  <p className="font-semibold text-emerald-950">
                    {expediente.oficioConductor.sintesisTecnica}
                  </p>
                </div>
                <p>
                  2. Conforme al levantamiento pericial realizado por la unidad policial comisionada y debidamente visado por esta Jefatura, se adjuntan al presente despacho los siguientes documentos originales que respaldan la evaluación:
                </p>
                <ul className="list-disc pl-6 space-y-1 text-xs text-[#454c58]">
                  {expediente.oficioConductor.anexos.map((anexo, idx) => (
                    <li key={idx}><strong>Anexo {idx + 1}:</strong> {anexo}</li>
                  ))}
                </ul>
                <p>
                  3. Lo anterior se eleva al conocimiento de esa autoridad para los fines legales y reglamentarios que estime procedentes en el marco de la Ley N° 21.659.
                </p>
                <p className="pt-2">Dios guarde a usted,</p>
              </div>

              <div className="pt-10 flex justify-end">
                <div className="text-center font-sans">
                  <div className="w-64 border-t border-[#16191f] pt-2">
                    <p className="font-bold text-xs text-[#16191f]">RODRIGO FUENZALIDA CISTERNAS</p>
                    <p className="text-[11px] text-[#454c58]">Coronel de Carabineros</p>
                    <p className="text-[10px] text-[#454c58]">Jefe Departamento de Seguridad Privada</p>
                    <span className="inline-block mt-1 text-[9px] font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-[4px] border border-emerald-200">
                      Visado y Despachado Electrónicamente (Simulado)
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 4. PROYECTO O RESOLUCIÓN EXENTA SPD */}
          {tipoDocumento === 'resolucion_exenta' && expediente.resolucionExenta && (
            <div className="space-y-6">
              <div className="border-b-2 border-[#16191f] pb-4 flex justify-between items-start">
                <div>
                  <h1 className="font-display font-extrabold text-sm tracking-tight text-[#16191f] uppercase">
                    República de Chile
                  </h1>
                  <h2 className="font-display font-bold text-xs text-[#454c58] uppercase">
                    Ministerio de Seguridad Pública
                  </h2>
                  <h3 className="text-xs text-[#074ce0] font-semibold">
                    Subsecretaría de Prevención del Delito
                  </h3>
                </div>
                <div className="text-right font-mono text-xs text-[#454c58]">
                  <p className="font-bold text-[#16191f] text-sm">
                    {expediente.resolucionExenta.numero || 'PROYECTO RESOLUCIÓN EXENTA'}
                  </p>
                  <p>EXPEDIENTE: {expediente.folio}</p>
                  <p className="mt-1">Santiago, {expediente.resolucionExenta.fechaEmision || 'Fecha pendiente de emisión'}</p>
                </div>
              </div>

              {/* Title */}
              <div className="text-center py-2 space-y-1">
                <h3 className="font-display font-bold text-sm tracking-tight text-[#16191f] uppercase">
                  CALIFICA RIESGO Y DETERMINA CALIDAD DE ENTIDAD OBLIGADA A LA INSTALACIÓN "{expediente.instalacion.toUpperCase()}"
                </h3>
                <p className="text-xs font-mono text-[#454c58]">
                  RESOLUCIÓN EXENTA N° {expediente.resolucionExenta.numero || 'S/N (PROYECTO)'}
                </p>
              </div>

              {/* Vistos */}
              <div className="space-y-2">
                <span className="font-bold text-xs uppercase tracking-wider text-[#16191f]">VISTOS:</span>
                <ul className="list-disc pl-6 space-y-1 text-xs text-justify text-[#454c58]">
                  {expediente.resolucionExenta.vistos.map((v, i) => (
                    <li key={i}>{v}</li>
                  ))}
                </ul>
              </div>

              {/* Considerandos */}
              <div className="space-y-2">
                <span className="font-bold text-xs uppercase tracking-wider text-[#16191f]">CONSIDERANDO:</span>
                <div className="space-y-2 text-xs text-justify text-[#16191f]">
                  {expediente.resolucionExenta.considerandos.map((c, i) => (
                    <p key={i}>{c}</p>
                  ))}
                </div>
              </div>

              {/* Technical vs Authority Comparison Box */}
              <div className="my-4 p-4 rounded-[8px] border border-[#dde0e6] bg-[#f3f4f6] grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
                <div className="border-r border-[#dde0e6] pr-2">
                  <span className="text-[10px] font-bold text-[#454c58] uppercase block">Resultado Técnico Matriz</span>
                  <span className="text-lg font-black font-display text-[#16191f]">
                    {expediente.resolucionExenta.resultadoTecnicoMatriz.puntaje.toFixed(2)} pts
                  </span>
                  <span className="block text-xs font-semibold text-[#074ce0]">
                    Riesgo {expediente.resolucionExenta.resultadoTecnicoMatriz.clasificacion.toUpperCase()}
                  </span>
                </div>
                <div className="border-r border-[#dde0e6] pr-2">
                  <span className="text-[10px] font-bold text-[#454c58] uppercase block">Nivel Determinado por Autoridad</span>
                  <span className="text-lg font-black font-display text-[#074ce0]">
                    {expediente.resolucionExenta.nivelRiesgoAutoridad.toUpperCase()}
                  </span>
                  <span className="block text-[10px] text-[#454c58]">Criterio Ministerial Fundado</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-[#454c58] uppercase block">Calificación Jurídica</span>
                  <span className={`text-base font-black font-display uppercase ${
                    expediente.resolucionExenta.calidadEntidadObligada ? 'text-red-700' : 'text-emerald-700'
                  }`}>
                    {expediente.resolucionExenta.calidadEntidadObligada ? 'ENTIDAD OBLIGADA' : 'NO OBLIGADA'}
                  </span>
                  <span className="block text-[10px] text-[#454c58]">Art. 3 Ley N° 21.659</span>
                </div>
              </div>

              {/* Authority Fundamentation */}
              <div className="p-3.5 bg-blue-50/60 border border-blue-200 rounded-[8px] text-xs space-y-1.5">
                <span className="font-bold text-blue-950 uppercase text-[11px] block">
                  Fundamentación de la Autoridad Ministerial:
                </span>
                <p className="text-blue-900 leading-relaxed italic">
                  "{expediente.resolucionExenta.fundamentacionAutoridad}"
                </p>
                {expediente.resolucionExenta.justificacionDiferenciaTecnica && (
                  <p className="text-amber-900 pt-1 text-[11px] font-medium border-t border-blue-200">
                    <strong>Justificación de Discrepancia Técnica:</strong> {expediente.resolucionExenta.justificacionDiferenciaTecnica}
                  </p>
                )}
              </div>

              {/* Resuelve */}
              <div className="space-y-3 pt-2">
                <span className="font-bold text-xs uppercase tracking-wider text-[#16191f]">RESUELVO:</span>
                <div className="space-y-2 text-xs text-justify text-[#16191f] pl-2 border-l-2 border-[#16191f]">
                  <p>
                    <strong>1° DECLÁRASE</strong> que el establecimiento denominado <strong>"{expediente.instalacion}"</strong>, de propiedad de la empresa <strong>{expediente.entidad}</strong>, RUT <strong>{expediente.rut}</strong>, {expediente.resolucionExenta.calidadEntidadObligada ? 'REVISTE' : 'NO REVISTE'} la calidad de <strong>Entidad Obligada</strong> a adoptar medidas de seguridad privada.
                  </p>
                  {expediente.resolucionExenta.calidadEntidadObligada && (
                    <>
                      <p>
                        <strong>2° ORDÉNASE</strong> a la entidad presentar ante la Autoridad Fiscalizadora competente un <strong>Estudio de Seguridad Privada</strong> en el plazo fatal de <strong>{expediente.resolucionExenta.plazoCumplimientoDias} días corridos</strong> contados desde la notificación del presente acto.
                      </p>
                      <p>
                        <strong>3° ESTABLÉCESE</strong> la exigencia de implementar las siguientes medidas operacionales mínimas:
                      </p>
                      <ul className="list-disc pl-6 space-y-1 text-[#454c58]">
                        {expediente.resolucionExenta.medidasObligatorias.map((m, idx) => (
                          <li key={idx}>{m}</li>
                        ))}
                      </ul>
                    </>
                  )}
                  <p>
                    <strong>4° NOTIFÍQUESE</strong> el presente acto a la entidad requirente conforme a las normas de la Ley N° 19.880 sobre Bases de los Procedimientos Administrativos.
                  </p>
                </div>
              </div>

              {/* Signature Authority */}
              <div className="pt-10 flex justify-between items-end">
                <div className="text-[11px] text-[#454c58]">
                  <p>Resolución tramitada en el marco de la Ley N° 21.659</p>
                  <p>Ref: Expediente Administrativo {expediente.folio}</p>
                </div>

                <div className="text-center font-sans">
                  <div className="w-64 border-t border-[#16191f] pt-2">
                    <p className="font-bold text-xs text-[#16191f]">DRA. PAULINA SOTO BUSTOS</p>
                    <p className="text-[11px] text-[#454c58]">Jefa División de Seguridad Privada</p>
                    <p className="text-[10px] text-[#454c58]">Subsecretaría de Prevención del Delito</p>
                    <span className="inline-block mt-1 text-[9px] font-mono text-blue-700 bg-blue-50 px-2 py-0.5 rounded-[4px] border border-blue-200">
                      Firma Electrónica Avanzada SEGPRES (Simulada)
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 5. CONSTANCIA DE NOTIFICACIÓN */}
          {tipoDocumento === 'notificacion' && (
            <div className="space-y-6">
              <div className="border-b-2 border-[#16191f] pb-4 flex justify-between items-start">
                <div>
                  <h1 className="font-display font-extrabold text-sm tracking-tight text-[#16191f] uppercase">
                    Subsecretaría de Prevención del Delito
                  </h1>
                  <h2 className="font-display font-bold text-xs text-[#454c58] uppercase">
                    Oficina de Partes y Notificaciones Oficiales
                  </h2>
                </div>
                <div className="text-right font-mono text-xs text-[#454c58]">
                  <p className="font-bold text-[#16191f] text-sm">ACTA DE NOTIFICACIÓN</p>
                  <p>EXPEDIENTE: {expediente.folio}</p>
                </div>
              </div>

              <div className="bg-[#f3f4f6] p-4 rounded-[8px] border border-[#dde0e6] space-y-2 text-xs">
                <div className="grid grid-cols-4 gap-2">
                  <span className="font-bold text-[#454c58]">DESTINATARIO:</span>
                  <span className="col-span-3 text-[#16191f] font-semibold">{expediente.notificacion?.destinatario || expediente.representanteLegal}</span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  <span className="font-bold text-[#454c58]">ENTIDAD:</span>
                  <span className="col-span-3 text-[#16191f]">{expediente.entidad} (RUT: {expediente.rut})</span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  <span className="font-bold text-[#454c58]">MEDIO DE NOTIFICACIÓN:</span>
                  <span className="col-span-3 text-[#074ce0] font-semibold">{expediente.notificacion?.medio || 'Correo Electrónico Certificado (Ley 19.880)'}</span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  <span className="font-bold text-[#454c58]">FECHA Y HORA:</span>
                  <span className="col-span-3 text-[#16191f]">{expediente.notificacion?.fechaNotificacion || 'Pendiente'}</span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  <span className="font-bold text-[#454c58]">N° CONSTANCIA:</span>
                  <span className="col-span-3 font-mono font-bold text-emerald-800">{expediente.notificacion?.constanciaNumero || 'S/N'}</span>
                </div>
              </div>

              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-[8px] text-xs text-emerald-950 space-y-1">
                <p className="font-bold">CERTIFICACIÓN MINISTERIAL DE CIERRE DE EXPEDIENTE:</p>
                <p>
                  Se certifica que con fecha {expediente.notificacion?.fechaNotificacion}, se ha procedido a notificar legalmente la Resolución Exenta N° {expediente.resolucionExenta?.numero || 'S/N'} a la entidad regulada, poniéndose término formal a la tramitación del expediente {expediente.folio} y ordenándose su incorporación al Registro Nacional de Entidades Obligadas de la Ley N° 21.659.
                </p>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
