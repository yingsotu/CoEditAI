import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import styled from 'styled-components'

const ModalOverlay = styled.div<{ $visible: boolean }>`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: ${props => props.$visible ? 'flex' : 'none'};
  align-items: center;
  justify-content: center;
  z-index: 2000;
  backdrop-filter: blur(4px);
`

const ModalWrapper = styled.div<{ $visible: boolean }>`
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%) scale(${props => props.$visible ? 1 : 0.95});
  background: white;
  border-radius: 12px;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
  padding: 24px;
  min-width: 400px;
  display: ${props => props.$visible ? 'block' : 'none'};
  z-index: 2001;
  transition: all 0.2s ease-out;
  animation: slideIn 0.3s ease-out;

  @keyframes slideIn {
    from {
      opacity: 0;
      transform: translate(-50%, -50%) scale(0.95);
    }
    to {
      opacity: 1;
      transform: translate(-50%, -50%) scale(1);
    }
  }
`

const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
`

const ModalTitle = styled.h3`
  font-size: 18px;
  font-weight: 600;
  color: #374151;
  margin: 0;
`

const CloseButton = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px 8px;
  color: #6B7280;
  font-size: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  transition: all 0.15s;

  &:hover {
    background: #F3F4F6;
    color: #374151;
  }
`

const FormGroup = styled.div`
  margin-bottom: 16px;
`

const Label = styled.label`
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: #374151;
  margin-bottom: 8px;
`

const InputWrapper = styled.div`
  position: relative;
`

const Input = styled.input<{ $hasError: boolean }>`
  width: 100%;
  padding: 10px 40px 10px 12px;
  border: 2px solid ${props => props.$hasError ? '#EF4444' : '#E5E7EB'};
  border-radius: 8px;
  font-size: 14px;
  color: #374151;
  outline: none;
  transition: all 0.2s;
  font-family: 'PingFang SC', sans-serif;

  &:focus {
    border-color: #2563EB;
    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
  }

  &::placeholder {
    color: #9CA3AF;
  }
`

const ToggleButton = styled.button`
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
  color: #6B7280;
  display: flex;
  align-items: center;
  justify-content: center;

  &:hover {
    color: #374151;
  }
`

const ErrorText = styled.p`
  font-size: 12px;
  color: #EF4444;
  margin: 6px 0 0 0;
`

const HelpText = styled.p`
  font-size: 12px;
  color: #6B7280;
  margin: 8px 0 0 0;
  line-height: 1.5;
`

const ButtonGroup = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 24px;
`

const Button = styled.button<{ $variant: 'primary' | 'danger' | 'secondary' }>`
  padding: 10px 20px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s;
  font-family: 'PingFang SC', sans-serif;

  ${props => props.$variant === 'primary' && `
    background: #2563EB;
    color: white;

    &:hover {
      background: #1D4ED8;
      box-shadow: 0 4px 12px rgba(37, 99, 235, 0.25);
    }

    &:active {
      transform: translateY(-1px);
    }
  `}

  ${props => props.$variant === 'danger' && `
    background: #FEF2F2;
    color: #DC2626;
    border: 1px solid #FECACA;

    &:hover {
      background: #FEE2E2;
    }
  `}

  ${props => props.$variant === 'secondary' && `
    background: #F9FAFB;
    color: #374151;
    border: 1px solid #E5E7EB;

    &:hover {
      background: #F3F4F6;
    }
  `}
`

const STORAGE_KEY = 'deepseek_api_config'

type APIConfigModalProps = {
  visible: boolean
  onClose: () => void
  onSave: (apiKey: string) => void
}

const APIConfigModal = ({ visible, onClose, onSave }: APIConfigModalProps) => {
  const [apiKey, setApiKey] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (visible) {
      const savedConfig = localStorage.getItem(STORAGE_KEY)
      if (savedConfig) {
        const { apiKey: savedKey } = JSON.parse(savedConfig)
        setApiKey(savedKey || '')
      }
      setError('')
    }
  }, [visible])

  const handleSave = () => {
    if (!apiKey.trim()) {
      setError('请输入API密钥')
      return
    }

    if (apiKey.trim().length < 10) {
      setError('API密钥格式不正确')
      return
    }

    const config = { apiKey: apiKey.trim() }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config))
    onSave(apiKey.trim())
    onClose()
    setError('')
  }

  const handleClear = () => {
    localStorage.removeItem(STORAGE_KEY)
    setApiKey('')
    setError('')
  }

  const handleClose = () => {
    setError('')
    onClose()
  }

  if (!visible) {
    return null
  }

  return (
    <>
      <ModalOverlay $visible={visible} onClick={handleClose} />
      <ModalWrapper $visible={visible}>
        <ModalHeader>
          <ModalTitle>配置 DeepSeek API</ModalTitle>
          <CloseButton onClick={handleClose}>×</CloseButton>
        </ModalHeader>

        <FormGroup>
          <Label>API 密钥</Label>
          <InputWrapper>
            <Input
              type={showPassword ? 'text' : 'password'}
              $hasError={!!error}
              value={apiKey}
              onChange={e => setApiKey(e.target.value)}
              placeholder="sk-xxxxxxxxxxxxxxxxxxxxxx"
            />
            <ToggleButton onClick={() => setShowPassword(!showPassword)}>
              {showPassword ? '👁️' : '🙈'}
            </ToggleButton>
          </InputWrapper>
          {error && <ErrorText>{error}</ErrorText>}
          <HelpText>
            API 密钥仅存储在本地浏览器中，不会上传到服务器。
            <br />
            请在 <a href="https://platform.deepseek.com/" target="_blank" rel="noopener noreferrer" style={{ color: '#2563EB' }}>DeepSeek 平台</a> 获取 API 密钥。
          </HelpText>
        </FormGroup>

        <ButtonGroup>
          <Button $variant="danger" onClick={handleClear}>清除</Button>
          <Button $variant="secondary" onClick={handleClose}>取消</Button>
          <Button $variant="primary" onClick={handleSave}>保存</Button>
        </ButtonGroup>
      </ModalWrapper>
    </>
  )
}

export default APIConfigModal
