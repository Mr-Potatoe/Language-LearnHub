'use client';

import * as React from 'react';
import { Code2, X, Github, Download, Check } from 'lucide-react';
import Fab from '@mui/material/Fab';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Avatar from '@mui/material/Avatar';
import Backdrop from '@mui/material/Backdrop';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import Fade from '@mui/material/Fade';
import Tooltip from '@mui/material/Tooltip';
import { ThemeSwitch } from '../theme/switch';

type InstallOutcome = 'idle' | 'prompting' | 'installed' | 'dismissed';

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export function FloatingCredits() {
  const [isOpen, setIsOpen] = React.useState(false);
  const [installPrompt, setInstallPrompt] = React.useState<BeforeInstallPromptEvent | null>(null);
  const [installState, setInstallState] = React.useState<InstallOutcome>('idle');

  React.useEffect(() => {
    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as BeforeInstallPromptEvent);
      setInstallState('idle');
    };

    const handleAppInstalled = () => {
      setInstallPrompt(null);
      setInstallState('installed');
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!installPrompt) return;

    setInstallState('prompting');
    try {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      setInstallState(choice.outcome === 'accepted' ? 'installed' : 'dismissed');
      if (choice.outcome === 'accepted') {
        setInstallPrompt(null);
      }
    } catch (error) {
      console.error('[PWA] Install prompt failed', error);
      setInstallState('dismissed');
    }
  };

  return (
    <>
      {/* Floating Action Button */}
      <Tooltip title={isOpen ? 'Close credits' : 'View credits'}>
        <Fab
          id="floating-credits-btn"
          color="primary"
          aria-label="View Credits"
          onClick={() => setIsOpen(!isOpen)}
          sx={{
            position: 'absolute',
            bottom: 24,
            right: 24,
            zIndex: 1300,
            width: 44,
            height: 44,
            minHeight: 44,
            boxShadow: '0 8px 24px rgba(11, 107, 112, 0.35)',
            transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
            '&:hover': {
              transform: 'scale(1.08)',
              boxShadow: '0 12px 28px rgba(11, 107, 112, 0.45)',
            },
          }}
        >
          {isOpen ? <X size={20} /> : <Code2 size={20} />}
        </Fab>
      </Tooltip>

      {/* Credits Card Modal */}
      <Fade in={isOpen} mountOnEnter unmountOnExit>
        <Card
          id="credits-popup-card"
          sx={{
            position: 'fixed',
            bottom: 80,
            right: 24,
            width: 320,
            zIndex: 1300,
            border: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.paper',
            boxShadow: '0 20px 40px -10px rgba(0,0,0,0.25)',
            borderRadius: 3.5,
          }}
        >
          <CardContent sx={{ p: 2.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
              <Avatar
                src="https://avatars.githubusercontent.com/u/132731058?v=4"
                alt="Mr-Potatoe"
                sx={{
                  width: 54,
                  height: 54,
                  border: '2px solid',
                  borderColor: 'primary.main',
                }}
              />
              <Box sx={{ flex: 1 }}>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                  Developed by
                </Typography>
                <Typography variant="h6" sx={{ fontSize: '1.05rem', fontWeight: 700 }}>
                  Mr-Potatoe
                </Typography>
              </Box>
            </Box>

            <Stack spacing={1.5}>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button
                  variant="outlined"
                  size="small"
                  fullWidth
                  component="a"
                  href="https://github.com/Mr-Potatoe"
                  target="_blank"
                  rel="noopener noreferrer"
                  startIcon={<Github size={15} />}
                  sx={{
                    borderRadius: 2,
                    fontSize: '0.75rem',
                    borderColor: 'divider',
                    color: 'text.primary',
                  }}
                >
                  GitHub
                </Button>

                <Button
                  variant="contained"
                  size="small"
                  fullWidth
                  onClick={handleInstallClick}
                  disabled={!installPrompt || installState === 'installed'}
                  startIcon={
                    installState === 'installed' ? (
                      <Check size={14} />
                    ) : (
                      <Download size={14} />
                    )
                  }
                  sx={{
                    borderRadius: 2,
                    fontSize: '0.75rem',
                  }}
                >
                  {installState === 'installed' ? 'Installed' : 'Install App'}
                </Button>
              </Box>

              {installState === 'dismissed' && (
                <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.7rem' }}>
                  Install dismissed — reopen this card to try again.
                </Typography>
              )}

              {installState === 'installed' && (
                <Typography variant="caption" sx={{ color: 'success.main', fontSize: '0.7rem', fontWeight: 600 }}>
                  App installed! You can now launch it anytime.
                </Typography>
              )}

              <Divider sx={{ my: 1 }} />

              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.75rem' }}>
                  Built with Next.js &amp; MUI
                </Typography>
                <ThemeSwitch />
              </Box>
            </Stack>
          </CardContent>
        </Card>
      </Fade>

      {/* Backdrop */}
      <Backdrop
        open={isOpen}
        onClick={() => setIsOpen(false)}
        sx={{
          zIndex: 1200,
          bgcolor: 'rgba(0, 0, 0, 0.35)',
          backdropFilter: 'blur(2px)',
        }}
      />
    </>
  );
}