'use client';

import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { UploadCloud } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { Client } from '@/lib/data';
import * as XLSX from 'xlsx';
import Papa from 'papaparse';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';

interface ClientDataUploaderProps {
  onDataLoaded: (data: any[]) => void;
  selectedClient: Client | null;
  isReadyForUpload: boolean;
  isProcessing: boolean;
}

export function ClientDataUploader({ onDataLoaded, selectedClient, isReadyForUpload, isProcessing }: ClientDataUploaderProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [pastedText, setPastedText] = useState('');
  const { toast } = useToast();

  const handleFileData = useCallback(async (file: File) => {
    if (!selectedClient) return;
    setIsUploading(true);

    try {
      let data: any[] = [];
      if (file.type === 'application/json') {
        data = JSON.parse(await file.text());
      } else if (file.type === 'text/csv') {
        data = await new Promise((resolve, reject) => {
          Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            complete: (results) => resolve(results.data as any[]),
            error: (error) => reject(error),
          });
        });
      } else if (file.type.includes('spreadsheetml') || file.type.includes('excel')) {
        const buffer = await file.arrayBuffer();
        const workbook = XLSX.read(buffer, { type: 'buffer' });
        const sheetName = workbook.SheetNames[0];
        data = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], { raw: false });
      } else {
        throw new Error('Unsupported file type.');
      }
      onDataLoaded(data);
      toast({
          title: "File Loaded",
          description: "Data has been loaded. Select a filter if applicable."
      })
    } catch (error) {
      console.error(error);
      toast({
        title: 'Processing Error',
        description: `Failed to process file: ${error instanceof Error ? error.message : 'Unknown error'}`,
        variant: 'destructive',
      });
    } finally {
      setIsUploading(false);
    }
  }, [selectedClient, toast, onDataLoaded]);

  const handlePastedTextData = async () => {
    if (!selectedClient) return;
    if (!pastedText) {
      toast({
        title: 'Error',
        description: 'Please paste some data to process.',
        variant: 'destructive',
      });
      return;
    }

    setIsUploading(true);
    try {
        let data: any[] = [];
        if (selectedClient.fileType === 'JSON') {
            data = JSON.parse(pastedText);
        } else if (selectedClient.fileType === 'CSV') {
            data = await new Promise((resolve, reject) => {
              Papa.parse<any>(pastedText, {
                header: true,
                skipEmptyLines: true,
                complete: (results: Papa.ParseResult<any>) => resolve(results.data as any[]),
                error: (error: Error) => reject(error),
              });
            });
        } else {
            throw new Error(`Pasting data is not supported for ${selectedClient.fileType} format.`);
        }
        onDataLoaded(data);
        toast({
          title: "Pasted Data Loaded",
          description: "Data has been loaded. Select a filter if applicable."
        })
    } catch(error) {
        console.error(error);
        toast({
            title: 'Processing Error',
            description: `Failed to process pasted data: ${error instanceof Error ? error.message : 'Unknown error'}`,
            variant: 'destructive',
        });
    } finally {
        setIsUploading(false);
    }
  };

  const handleDrag = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileData(e.dataTransfer.files[0]);
    }
  };
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFileData(e.target.files[0]);
    }
  };

  const isUploadingDisabled = !isReadyForUpload || isUploading || isProcessing;

  return (
    <Card>
      <CardHeader>
        <CardTitle>2. Proporcionar datos</CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="upload" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="upload" disabled={isUploadingDisabled}>Subir archivo</TabsTrigger>
            <TabsTrigger value="paste" disabled={isUploadingDisabled || selectedClient?.fileType === 'Excel'}>Pegar datos</TabsTrigger>
          </TabsList>
          <TabsContent value="upload">
            <div 
              className={`mt-4 border-2 border-dashed rounded-lg p-6 text-center transition-colors ${dragActive ? "border-primary bg-accent/20" : "border-border hover:border-primary/50"}`}
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
            >
              <input 
                type="file" 
                id="file-upload" 
                className="hidden" 
                onChange={handleInputChange} 
                accept=".csv, .json, .xlsx, .xls, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
                disabled={isUploadingDisabled}
              />
              <label htmlFor="file-upload" className={`flex flex-col items-center justify-center gap-2 ${isUploadingDisabled ? 'cursor-not-allowed text-muted-foreground' : 'cursor-pointer'}`}>
                <UploadCloud className="w-10 h-10 text-muted-foreground" />
                <span className="font-medium">
                  {dragActive ? "Suelta el archivo aquí" : "Arrastra y suelta o haz clic para subir"}
                </span>
                <span className="text-sm text-muted-foreground">Soporta: CSV, JSON, Excel</span>
                {isUploading && <p className="mt-2 text-sm text-primary">Cargando...</p>}
              </label>
            </div>
          </TabsContent>
          <TabsContent value="paste">
            <div className="mt-4 space-y-4">
                <Textarea 
                    placeholder={`Paste your ${selectedClient?.fileType} data here.`}
                    className="min-h-[200px] font-mono text-xs"
                    value={pastedText}
                    onChange={(e) => setPastedText(e.target.value)}
                    disabled={isUploadingDisabled}
                />
                <Button onClick={handlePastedTextData} disabled={isUploadingDisabled}>
                    {isUploading ? "Loading..." : "Load Pasted Data"}
                </Button>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
