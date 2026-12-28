'use client';

import * as React from 'react';
import { useDbStatus } from '@/hooks/use-db-status';
import Card from '@mui/material/Card';
import CardHeader from '@mui/material/CardHeader';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Paper from '@mui/material/Paper';
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import {
  Database,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Server,
  Code2,
  Terminal,
  Copy,
  Check,
  Zap,
} from 'lucide-react';

export function DbStatusCard() {
  const { data, isLoading, isFetching, refetch } = useDbStatus();
  const [activeTab, setActiveTab] = React.useState(0);
  const [copiedTab, setCopiedTab] = React.useState<string | null>(null);

  const isHealthy = data?.status === 'healthy' && data?.database?.success;

  const copyToClipboard = (text: string, tabKey: string) => {
    navigator.clipboard.writeText(text);
    setCopiedTab(tabKey);
    setTimeout(() => setCopiedTab(null), 2000);
  };

  const queryCodeSnippet = `// src/app/api/items/route.ts
import { NextResponse } from 'next/server'
import { query, execute } from '@/lib/db'

export async function GET() {
  // Parameterized query with automatic type casting
  const items = await query<{ id: number; name: string; created_at: string }>(
    'SELECT id, name, created_at FROM items ORDER BY id DESC LIMIT ?',
    [10]
  )
  return NextResponse.json({ items })
}

export async function POST(req: Request) {
  const { name } = await req.json()
  const result = await execute(
    'INSERT INTO items (name) VALUES (?)',
    [name]
  )
  return NextResponse.json({ insertId: result.insertId }, { status: 201 })
}`;

  const transactionCodeSnippet = `// Transaction helper with automatic BEGIN, COMMIT & ROLLBACK
import { transaction } from '@/lib/db'
import type { ResultSetHeader } from 'mysql2/promise'

export async function createOrderWithItems(userId: number, items: Array<{ name: string; price: number }>) {
  return await transaction(async (conn) => {
    // 1. Insert parent order
    const [orderRes] = await conn.execute<ResultSetHeader>(
      'INSERT INTO orders (user_id, status) VALUES (?, ?)',
      [userId, 'pending']
    )
    const orderId = orderRes.insertId

    // 2. Insert items inside the same atomic transaction
    for (const item of items) {
      await conn.execute(
        'INSERT INTO order_items (order_id, name, price) VALUES (?, ?, ?)',
        [orderId, item.name, item.price]
      )
    }

    return { orderId, itemCount: items.length }
  })
}`;

  const clientQuerySnippet = `// src/hooks/use-items.ts
'use client'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

export function useItems() {
  return useQuery({
    queryKey: ['items'],
    queryFn: async () => {
      const res = await fetch('/api/items')
      if (!res.ok) throw new Error('Failed to fetch items')
      return res.json()
    },
  })
}`;

  return (
    <Stack spacing={3} sx={{ width: '100%', maxWidth: 896 }}>
      {/* Live Status Card */}
      <Card
        sx={{
          border: '1px solid',
          borderColor: 'divider',
          bgcolor: 'background.paper',
          overflow: 'hidden',
          transition: 'all 0.25s ease',
        }}
      >
        <CardHeader
          avatar={
            <Box
              sx={{
                p: 1.25,
                borderRadius: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: 'primary.main',
                color: 'primary.contrastText',
                boxShadow: '0 4px 14px rgba(37, 99, 235, 0.25)',
              }}
            >
              <Database size={20} />
            </Box>
          }
          action={
            <Button
              id="refresh-db-status-btn"
              variant="outlined"
              size="small"
              onClick={() => refetch()}
              disabled={isFetching}
              startIcon={
                isFetching ? (
                  <CircularProgress size={14} color="inherit" />
                ) : (
                  <RefreshCw size={14} />
                )
              }
              sx={{
                borderRadius: 2,
                fontSize: '0.8125rem',
                textTransform: 'none',
                borderColor: 'divider',
                color: 'text.primary',
                '&:hover': {
                  borderColor: 'primary.main',
                },
              }}
            >
              {isFetching ? 'Refreshing' : 'Refresh'}
            </Button>
          }
          title={
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Typography variant="h6" sx={{ fontSize: '1.1rem', fontWeight: 700 }}>
                MySQL2 Database Status
              </Typography>
              {isLoading ? (
                <Chip
                  label="Checking..."
                  size="small"
                  variant="outlined"
                  sx={{
                    fontWeight: 600,
                    animation: 'pulse 1.5s infinite',
                    fontSize: '0.75rem',
                  }}
                />
              ) : isHealthy ? (
                <Chip
                  icon={<CheckCircle2 size={13} style={{ color: '#10b981' }} />}
                  label="Connected"
                  size="small"
                  sx={{
                    bgcolor: 'rgba(16, 185, 129, 0.12)',
                    color: '#059669',
                    borderColor: 'rgba(16, 185, 129, 0.3)',
                    borderWidth: 1,
                    borderStyle: 'solid',
                    fontWeight: 600,
                    fontSize: '0.75rem',
                  }}
                />
              ) : (
                <Chip
                  icon={<AlertTriangle size={13} style={{ color: '#ef4444' }} />}
                  label="Disconnected"
                  size="small"
                  sx={{
                    bgcolor: 'rgba(239, 68, 68, 0.12)',
                    color: '#dc2626',
                    borderColor: 'rgba(239, 68, 68, 0.3)',
                    borderWidth: 1,
                    borderStyle: 'solid',
                    fontWeight: 600,
                    fontSize: '0.75rem',
                  }}
                />
              )}
            </Box>
          }
          subheader={
            <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.8125rem', mt: 0.25 }}>
              Real-time connection verification using{' '}
              <Box
                component="code"
                sx={{
                  px: 0.75,
                  py: 0.25,
                  borderRadius: 1,
                  bgcolor: 'action.hover',
                  fontFamily: 'monospace',
                  fontSize: '0.75rem',
                  border: '1px solid',
                  borderColor: 'divider',
                }}
              >
                mysql2/promise
              </Box>{' '}
              and TanStack Query
            </Typography>
          }
          sx={{ pb: 2 }}
        />

        <CardContent sx={{ pt: 0 }}>
          {/* Status Metrics Cards */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' },
              gap: 2,
              mb: 2,
            }}
          >
            {/* Latency */}
            <Paper
              elevation={0}
              sx={{
                p: 2,
                borderRadius: 2.5,
                bgcolor: 'action.hover',
                border: '1px solid',
                borderColor: 'divider',
                transition: 'border-color 0.2s',
                '&:hover': { borderColor: 'primary.main' },
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.75 }}>
                <Zap size={14} className="text-amber-500" />
                <Typography
                  variant="caption"
                  sx={{
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    color: 'text.secondary',
                    fontSize: '0.6875rem',
                  }}
                >
                  Latency
                </Typography>
              </Box>
              <Typography variant="h6" sx={{ fontWeight: 800, color: 'text.primary' }}>
                {isLoading ? '...' : isHealthy ? `${data?.database?.latencyMs} ms` : 'N/A'}
              </Typography>
            </Paper>

            {/* Target Host / DB */}
            <Paper
              elevation={0}
              sx={{
                p: 2,
                borderRadius: 2.5,
                bgcolor: 'action.hover',
                border: '1px solid',
                borderColor: 'divider',
                transition: 'border-color 0.2s',
                '&:hover': { borderColor: 'primary.main' },
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.75 }}>
                <Server size={14} className="text-blue-500" />
                <Typography
                  variant="caption"
                  sx={{
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    color: 'text.secondary',
                    fontSize: '0.6875rem',
                  }}
                >
                  Target Host / DB
                </Typography>
              </Box>
              <Typography
                variant="body1"
                noWrap
                title={data?.database?.database || 'None'}
                sx={{ fontWeight: 700, color: 'text.primary', fontSize: '0.9375rem' }}
              >
                {isLoading
                  ? '...'
                  : data?.database?.database
                  ? `${data.database.host || 'localhost'} (${data.database.database})`
                  : 'Not Configured'}
              </Typography>
            </Paper>

            {/* MySQL Version */}
            <Paper
              elevation={0}
              sx={{
                p: 2,
                borderRadius: 2.5,
                bgcolor: 'action.hover',
                border: '1px solid',
                borderColor: 'divider',
                transition: 'border-color 0.2s',
                '&:hover': { borderColor: 'primary.main' },
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.75 }}>
                <Terminal size={14} className="text-emerald-500" />
                <Typography
                  variant="caption"
                  sx={{
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    color: 'text.secondary',
                    fontSize: '0.6875rem',
                  }}
                >
                  MySQL Version
                </Typography>
              </Box>
              <Typography
                variant="body1"
                noWrap
                sx={{ fontWeight: 700, color: 'text.primary', fontSize: '0.9375rem' }}
              >
                {isLoading ? '...' : isHealthy ? data?.database?.version || 'MySQL 8+' : 'Offline'}
              </Typography>
            </Paper>
          </Box>

          {!isHealthy && !isLoading && (
            <Alert
              severity="warning"
              icon={<AlertTriangle size={18} />}
              sx={{
                borderRadius: 2.5,
                fontSize: '0.8125rem',
                border: '1px solid',
                borderColor: 'warning.light',
              }}
            >
              <AlertTitle sx={{ fontWeight: 700, fontSize: '0.875rem' }}>
                Database is not connected yet
              </AlertTitle>
              {data?.database?.error ||
                'Make sure MySQL is running and configure your credentials in .env or .env.local (copy from .env.example).'}
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Code Snippets & Usage Guide */}
      <Card
        sx={{
          border: '1px solid',
          borderColor: 'divider',
          bgcolor: 'background.paper',
          overflow: 'hidden',
        }}
      >
        <CardHeader
          title={
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
              <Code2 size={18} className="text-blue-500" />
              <Typography variant="h6" sx={{ fontSize: '1rem', fontWeight: 700 }}>
                Raw SQL Quickstart Snippets
              </Typography>
            </Box>
          }
          subheader={
            <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.8125rem', mt: 0.25 }}>
              How to perform typed queries, atomic transactions, and consume them with TanStack Query.
            </Typography>
          }
          sx={{ pb: 1 }}
        />

        <CardContent>
          <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
            <Tabs
              value={activeTab}
              onChange={(_, newValue) => setActiveTab(newValue)}
              aria-label="code snippets tabs"
            >
              <Tab label="Query & Execute" id="snippet-tab-query" />
              <Tab label="Transactions" id="snippet-tab-transactions" />
              <Tab label="TanStack Query" id="snippet-tab-tanstack" />
            </Tabs>
          </Box>

          {/* Snippet display box */}
          <Box
            sx={{
              position: 'relative',
              borderRadius: 2.5,
              bgcolor: '#090d16',
              p: 2.5,
              color: '#f8fafc',
              fontSize: '0.8125rem',
              fontFamily: 'monospace',
              overflowX: 'auto',
              border: '1px solid rgba(255, 255, 255, 0.1)',
            }}
          >
            {activeTab === 0 && (
              <>
                <Tooltip title="Copy code">
                  <IconButton
                    size="small"
                    onClick={() => copyToClipboard(queryCodeSnippet, 'query')}
                    sx={{
                      position: 'absolute',
                      top: 10,
                      right: 10,
                      color: 'rgba(255, 255, 255, 0.7)',
                      bgcolor: 'rgba(255, 255, 255, 0.08)',
                      '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.16)' },
                    }}
                  >
                    {copiedTab === 'query' ? (
                      <Check size={15} style={{ color: '#34d399' }} />
                    ) : (
                      <Copy size={15} />
                    )}
                  </IconButton>
                </Tooltip>
                <pre style={{ margin: 0 }}>{queryCodeSnippet}</pre>
              </>
            )}

            {activeTab === 1 && (
              <>
                <Tooltip title="Copy code">
                  <IconButton
                    size="small"
                    onClick={() => copyToClipboard(transactionCodeSnippet, 'transaction')}
                    sx={{
                      position: 'absolute',
                      top: 10,
                      right: 10,
                      color: 'rgba(255, 255, 255, 0.7)',
                      bgcolor: 'rgba(255, 255, 255, 0.08)',
                      '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.16)' },
                    }}
                  >
                    {copiedTab === 'transaction' ? (
                      <Check size={15} style={{ color: '#34d399' }} />
                    ) : (
                      <Copy size={15} />
                    )}
                  </IconButton>
                </Tooltip>
                <pre style={{ margin: 0 }}>{transactionCodeSnippet}</pre>
              </>
            )}

            {activeTab === 2 && (
              <>
                <Tooltip title="Copy code">
                  <IconButton
                    size="small"
                    onClick={() => copyToClipboard(clientQuerySnippet, 'client')}
                    sx={{
                      position: 'absolute',
                      top: 10,
                      right: 10,
                      color: 'rgba(255, 255, 255, 0.7)',
                      bgcolor: 'rgba(255, 255, 255, 0.08)',
                      '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.16)' },
                    }}
                  >
                    {copiedTab === 'client' ? (
                      <Check size={15} style={{ color: '#34d399' }} />
                    ) : (
                      <Copy size={15} />
                    )}
                  </IconButton>
                </Tooltip>
                <pre style={{ margin: 0 }}>{clientQuerySnippet}</pre>
              </>
            )}
          </Box>

          <Divider sx={{ my: 2 }} />

          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              justifyContent: 'space-between',
              alignItems: { xs: 'flex-start', sm: 'center' },
              gap: 1.5,
              fontSize: '0.8125rem',
              color: 'text.secondary',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Terminal size={14} className="text-blue-500" />
              <Typography variant="body2" sx={{ fontSize: '0.8125rem', color: 'text.secondary' }}>
                Test connection in CLI:{' '}
                <Box
                  component="code"
                  sx={{
                    px: 1,
                    py: 0.25,
                    borderRadius: 1,
                    bgcolor: 'action.hover',
                    fontFamily: 'monospace',
                    fontWeight: 600,
                    color: 'text.primary',
                  }}
                >
                  npm run db:test
                </Box>
              </Typography>
            </Box>
            <Typography variant="body2" sx={{ fontSize: '0.8125rem', color: 'text.secondary' }}>
              Edit connection settings in{' '}
              <Box
                component="code"
                sx={{
                  px: 0.75,
                  py: 0.25,
                  borderRadius: 1,
                  bgcolor: 'action.hover',
                  fontFamily: 'monospace',
                }}
              >
                .env.local
              </Box>
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </Stack>
  );
}
