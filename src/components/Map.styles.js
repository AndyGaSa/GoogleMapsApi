const MapStyles = {
  container: {
    // border-box + auto margins: 80vw + 10vw margins + border used to
    // exceed 100vw on mobile and cause horizontal overflow.
    boxSizing: 'border-box',
    width: 'min(1152px, calc(100vw - 24px))',
    height: '80vh',
    margin: '3vh auto',
    border: '3px solid pink',
    borderRadius: '9px',
  },
  searchForm: {
    display: 'flex',
    gap: '8px',
    alignItems: 'stretch',
    boxSizing: 'border-box',
    width: 'min(640px, calc(100vw - 24px))',
    margin: '5vh auto 0',
  },
  searchInputStyle: {
    // Flex item instead of a fixed 35vw width (~136px on a 390px phone,
    // which truncated the placeholder).
    flex: '1 1 auto',
    minWidth: 0,
    boxSizing: 'border-box',
    border: '1px solid transparent',
    height: '44px',
    padding: '0 12px',
    borderRadius: '3px',
    boxShadow: '0 2px 6px rgba(0, 0, 0, 0.3)',
    fontSize: '16px',
  },
  searchButton: {
    flex: '0 0 auto',
    minHeight: '44px',
    padding: '0 16px',
    cursor: 'pointer',
  },
  resultsList: {
    listStyle: 'none',
    boxSizing: 'border-box',
    width: 'min(640px, calc(100vw - 24px))',
    margin: '8px auto 0',
    padding: 0,
  },
  resultButton: {
    boxSizing: 'border-box',
    width: '100%',
    padding: '10px 12px',
    overflowWrap: 'anywhere',
    textAlign: 'left',
    cursor: 'pointer',
  },
  statusMessage: {
    boxSizing: 'border-box',
    width: 'min(640px, calc(100vw - 24px))',
    margin: '8px auto 0',
    overflowWrap: 'anywhere',
  },
  marker: {
    color: 'pink',
    marginTop: '1vh',
    boxSizing: 'border-box',
    border: '1px solid transparent',
    width: '25vw',
    height: '5vh',
  },
};

export default MapStyles;
